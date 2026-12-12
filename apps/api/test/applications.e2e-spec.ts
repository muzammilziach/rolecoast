import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import {
  apiErrorSchema,
  applicationBoardResponseSchema,
  applicationListResponseSchema,
  applicationSchema,
  statusTimelineResponseSchema,
} from '@rolecoast/contracts';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

interface TestUser {
  id: string;
  token: string;
  client: SupabaseClient;
}

describe('Applications (e2e)', () => {
  let app: INestApplication<App>;
  let admin: SupabaseClient;
  let userA: TestUser;
  let userB: TestUser;
  let createdId: string;

  beforeAll(async () => {
    const supabaseUrl = process.env.SUPABASE_URL;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !publishableKey || !secretKey) {
      throw new Error('The test Supabase environment is missing values.');
    }

    admin = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    async function createTestUser(
      label: string,
      url: string,
      key: string,
    ): Promise<TestUser> {
      const email = `applications-${label}-${randomUUID()}@example.test`;
      const password = `pw-${randomUUID()}`;

      const created = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (created.error) throw created.error;

      const client = createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const signedIn = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (signedIn.error) throw signedIn.error;

      const token = signedIn.data.session?.access_token;
      if (!token) throw new Error('No access token returned.');

      return { id: created.data.user.id, token, client };
    }

    userA = await createTestUser('a', supabaseUrl, publishableKey);
    userB = await createTestUser('b', supabaseUrl, publishableKey);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  }, 30_000);

  afterAll(async () => {
    if (app) await app.close();
    if (userA) await admin.auth.admin.deleteUser(userA.id);
    if (userB) await admin.auth.admin.deleteUser(userB.id);
  });

  const server = () => request(app.getHttpServer());

  const authorized = (user: TestUser) => {
    const header = `Bearer ${user.token}`;

    return {
      get: (path: string) => server().get(path).set('Authorization', header),
      post: (path: string) => server().post(path).set('Authorization', header),
      patch: (path: string) =>
        server().patch(path).set('Authorization', header),
      delete: (path: string) =>
        server().delete(path).set('Authorization', header),
    };
  };

  const asA = () => authorized(userA);
  const asB = () => authorized(userB);

  it('requires a token', async () => {
    await server().get('/api/v1/applications').expect(401);
    await server().get('/api/v1/applications/board').expect(401);
    await server()
      .get(
        '/api/v1/applications/11111111-1111-4111-8111-111111111111/timeline',
      )
      .expect(401);
    await server()
      .post('/api/v1/applications')
      .send({ company: 'Acme', title: 'Engineer' })
      .expect(401);
    await server()
      .delete('/api/v1/applications/11111111-1111-4111-8111-111111111111')
      .expect(401);
  });

  it('rejects invalid input', async () => {
    const missingTitle = await asA()
      .post('/api/v1/applications')
      .send({ company: 'Acme' })
      .expect(400);
    expect(apiErrorSchema.parse(missingTitle.body).code).toBe(
      'VALIDATION_FAILED',
    );

    await asA()
      .post('/api/v1/applications')
      .send({ company: 'Acme', title: 'Engineer', salaryMin: 100, salaryMax: 50 })
      .expect(400);

    await asA().get('/api/v1/applications?pageSize=101').expect(400);
    await asA().get('/api/v1/applications/not-a-uuid').expect(400);
    await asA()
      .get('/api/v1/applications/not-a-uuid/timeline')
      .expect(400);
  });

  it('creates an application with database defaults', async () => {
    const response = await asA()
      .post('/api/v1/applications')
      .send({ company: 'Acme', title: 'Engineer' })
      .expect(201);

    const application = applicationSchema.parse(response.body);
    expect(application.status).toBe('wishlist');
    expect(application.currency).toBe('EUR');
    expect(application.priority).toBeNull();
    expect(application.jobDescription).toBeNull();
    expect(application).not.toHaveProperty('userId');
    createdId = application.id;
  });

  it('creates a full application and normalizes its currency', async () => {
    const response = await asA()
      .post('/api/v1/applications')
      .send({
        company: 'FullCo',
        title: 'Senior Engineer',
        jobUrl: 'https://example.com/jobs/1',
        jobDescription: 'Build things',
        location: 'Berlin',
        workMode: 'hybrid',
        source: 'LinkedIn',
        status: 'applied',
        priority: 'high',
        salaryMin: 60000,
        salaryMax: 80000,
        currency: 'eur',
        appliedAt: '2026-12-01',
        deadlineAt: '2026-12-20',
      })
      .expect(201);

    const application = applicationSchema.parse(response.body);
    expect(application.currency).toBe('EUR');
    expect(application.status).toBe('applied');
    expect(application.workMode).toBe('hybrid');
    expect(application.appliedAt).toBe('2026-12-01');
    expect(application.salaryMin).toBe(60000);
  });

  it('reads an application and a list summary', async () => {
    const response = await asA()
      .get(`/api/v1/applications/${createdId}`)
      .expect(200);
    expect(applicationSchema.parse(response.body).id).toBe(createdId);

    const list = await asA().get('/api/v1/applications').expect(200);
    const body = applicationListResponseSchema.parse(list.body);
    expect(body.total).toBeGreaterThanOrEqual(2);
    expect(body.items[0]).not.toHaveProperty('jobDescription');
  });

  it('records status history and ignores unchanged status updates', async () => {
    const initial = await userA.client
      .from('status_events')
      .select('*')
      .eq('application_id', createdId)
      .order('changed_at', { ascending: true });
    expect(initial.error).toBeNull();
    expect(initial.data).toHaveLength(1);
    expect(initial.data?.[0]).toMatchObject({
      from_status: null,
      to_status: 'wishlist',
    });

    const patched = await asA()
      .patch(`/api/v1/applications/${createdId}`)
      .send({ status: 'applied' })
      .expect(200);
    expect(applicationSchema.parse(patched.body).status).toBe('applied');

    const afterFirstChange = await userA.client
      .from('status_events')
      .select('*')
      .eq('application_id', createdId)
      .order('changed_at', { ascending: true });
    expect(afterFirstChange.data).toHaveLength(2);
    expect(afterFirstChange.data?.[1]).toMatchObject({
      from_status: 'wishlist',
      to_status: 'applied',
    });

    await asA()
      .patch(`/api/v1/applications/${createdId}`)
      .send({ status: 'applied' })
      .expect(200);

    const afterSameStatus = await userA.client
      .from('status_events')
      .select('*')
      .eq('application_id', createdId);
    expect(afterSameStatus.data).toHaveLength(2);
  });

  it('returns the status timeline oldest first', async () => {
    const response = await asA()
      .get(`/api/v1/applications/${createdId}/timeline`)
      .expect(200);

    const timeline = statusTimelineResponseSchema.parse(response.body);
    expect(timeline.items).toHaveLength(2);
    expect(timeline.items[0]).toMatchObject({
      fromStatus: null,
      toStatus: 'wishlist',
    });
    expect(timeline.items[1]).toMatchObject({
      fromStatus: 'wishlist',
      toStatus: 'applied',
    });
    expect(Date.parse(timeline.items[0].changedAt)).toBeLessThanOrEqual(
      Date.parse(timeline.items[1].changedAt),
    );
  });

  it('paginates and sorts the list', async () => {
    for (const company of ['Beta Corp', 'Gamma Inc']) {
      await asA()
        .post('/api/v1/applications')
        .send({ company, title: 'Engineer' })
        .expect(201);
    }

    const firstPage = await asA()
      .get('/api/v1/applications?page=1&pageSize=2&sort=company_asc')
      .expect(200);
    const first = applicationListResponseSchema.parse(firstPage.body);
    expect(first.page).toBe(1);
    expect(first.pageSize).toBe(2);
    expect(first.items).toHaveLength(2);
    expect(first.total).toBeGreaterThanOrEqual(4);

    const secondPage = await asA()
      .get('/api/v1/applications?page=2&pageSize=2&sort=company_asc')
      .expect(200);
    expect(applicationListResponseSchema.parse(secondPage.body).items).toHaveLength(2);
  });

  it('returns every active application for the board', async () => {
    const response = await asA()
      .get('/api/v1/applications/board')
      .expect(200);

    const board = applicationBoardResponseSchema.parse(response.body);
    expect(board.items.length).toBeGreaterThanOrEqual(4);
    expect(board.total).toBeGreaterThanOrEqual(board.items.length);
    expect(board.truncated).toBe(false);
    expect(board.items.map((item) => item.id)).toContain(createdId);
    expect(board.items[0]).not.toHaveProperty('jobDescription');

    const archived = await asA()
      .post('/api/v1/applications')
      .send({ company: 'Archived Co', title: 'Engineer' })
      .expect(201);
    const archivedId = applicationSchema.parse(archived.body).id;

    const update = await userA.client
      .from('applications')
      .update({ archived_at: new Date().toISOString() })
      .eq('id', archivedId);
    expect(update.error).toBeNull();

    const afterArchive = await asA()
      .get('/api/v1/applications/board')
      .expect(200);
    const archivedBoard = applicationBoardResponseSchema.parse(
      afterArchive.body,
    );
    expect(archivedBoard.items.map((item) => item.id)).not.toContain(
      archivedId,
    );
    expect(archivedBoard.total).toBe(archivedBoard.items.length);
    expect(archivedBoard.truncated).toBe(false);

    const otherUser = await asB()
      .get('/api/v1/applications/board')
      .expect(200);
    const otherBoard = applicationBoardResponseSchema.parse(otherUser.body);
    expect(otherBoard.items).toEqual([]);
    expect(otherBoard.total).toBe(0);
    expect(otherBoard.truncated).toBe(false);
  });

  it('isolates users', async () => {
    const list = await asB().get('/api/v1/applications').expect(200);
    expect(applicationListResponseSchema.parse(list.body).total).toBe(0);

    await asB().get(`/api/v1/applications/${createdId}`).expect(404);
    await asB()
      .get(`/api/v1/applications/${createdId}/timeline`)
      .expect(404);
    await asB()
      .patch(`/api/v1/applications/${createdId}`)
      .send({ title: 'Hijacked' })
      .expect(404);
    await asB().delete(`/api/v1/applications/${createdId}`).expect(404);

    const rows = await userB.client.from('applications').select('*');
    expect(rows.data).toEqual([]);
    const events = await userB.client.from('status_events').select('*');
    expect(events.data).toEqual([]);
  });

  it('returns 404 for unknown applications', async () => {
    const unknownId = '22222222-2222-4222-8222-222222222222';
    await asA().get(`/api/v1/applications/${unknownId}`).expect(404);
    await asA()
      .get(`/api/v1/applications/${unknownId}/timeline`)
      .expect(404);
    await asA()
      .patch(`/api/v1/applications/${unknownId}`)
      .send({ title: 'Missing' })
      .expect(404);
    await asA().delete(`/api/v1/applications/${unknownId}`).expect(404);
  });

  it('deletes an application and its status history', async () => {
    await asA().delete(`/api/v1/applications/${createdId}`).expect(204);
    await asA().get(`/api/v1/applications/${createdId}`).expect(404);

    const events = await userA.client
      .from('status_events')
      .select('*')
      .eq('application_id', createdId);
    expect(events.data).toEqual([]);
  });

  it('documents the application routes in OpenAPI', async () => {
    const response = await server().get('/api/docs-json').expect(200);
    expect(response.body.paths['/api/v1/applications']).toBeDefined();
    expect(
      response.body.paths['/api/v1/applications/board'],
    ).toBeDefined();
    expect(
      response.body.paths['/api/v1/applications/{id}/timeline'],
    ).toBeDefined();
    expect(
      response.body.paths['/api/v1/applications/{id}'],
    ).toBeDefined();
  });
});
