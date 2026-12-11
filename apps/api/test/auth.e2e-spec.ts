import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import {
  apiErrorSchema,
  healthResponseSchema,
  meResponseSchema,
} from '@rolecoast/contracts';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let admin: SupabaseClient;
  let userId: string | undefined;
  let email: string;
  let accessToken: string;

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

    email = `e2e-${randomUUID()}@example.test`;
    const password = `pw-${randomUUID()}`;

    const created = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (created.error) throw created.error;
    userId = created.data.user.id;

    const userClient = createClient(supabaseUrl, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const signedIn = await userClient.auth.signInWithPassword({
      email,
      password,
    });
    if (signedIn.error) throw signedIn.error;

    accessToken = signedIn.data.session?.access_token ?? '';
    if (!accessToken) throw new Error('No access token returned.');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  }, 30_000);

  afterAll(async () => {
    if (app) await app.close();
    if (userId) await admin.auth.admin.deleteUser(userId);
  });

  it('allows health without a token', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);

    expect(healthResponseSchema.parse(response.body).status).toBe('ok');
  });

  it('rejects /me without a token', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/me')
      .expect(401);

    expect(apiErrorSchema.parse(response.body).code).toBe('UNAUTHORIZED');
  });

  it('rejects malformed tokens', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/me')
      .set('Authorization', 'Token abc')
      .expect(401);

    await request(app.getHttpServer())
      .get('/api/v1/me')
      .set('Authorization', 'Bearer not-a-jwt')
      .expect(401);
  });

  it('returns the authenticated user', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const body = meResponseSchema.parse(response.body);
    expect(body.userId).toBe(userId);
    expect(body.email).toBe(email);
  });

  it('documents the protected route in OpenAPI', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);

    expect(response.body.paths['/api/v1/me']).toBeDefined();
  });
});
