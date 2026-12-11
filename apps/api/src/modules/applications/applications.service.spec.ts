import { NotFoundException } from '@nestjs/common';
import type {
  Application,
  ApplicationListQuery,
  ApplicationListResponse,
  CreateApplication,
  UpdateApplication,
} from '@rolecoast/contracts';
import { describe, expect, it, vi } from 'vitest';
import type { ApplicationsRepository } from './applications.repository.js';
import { ApplicationsService } from './applications.service.js';

const application: Application = {
  id: '11111111-1111-4111-8111-111111111111',
  company: 'Acme',
  title: 'Engineer',
  jobUrl: null,
  jobDescription: null,
  location: null,
  workMode: null,
  source: null,
  status: 'wishlist',
  priority: null,
  salaryMin: null,
  salaryMax: null,
  currency: 'EUR',
  appliedAt: null,
  deadlineAt: null,
  archivedAt: null,
  createdAt: '2026-12-11T00:00:00.000Z',
  updatedAt: '2026-12-11T00:00:00.000Z',
};

const query: ApplicationListQuery = {
  page: 1,
  pageSize: 25,
  sort: 'updated_desc',
};

function setup() {
  const repository = {
    list: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };
  const service = new ApplicationsService(
    repository as unknown as ApplicationsRepository,
  );

  return { repository, service };
}

describe('ApplicationsService', () => {
  it('delegates list to the repository', async () => {
    const { repository, service } = setup();
    const response: ApplicationListResponse = {
      items: [],
      page: 1,
      pageSize: 25,
      total: 0,
    };
    repository.list.mockResolvedValue(response);

    await expect(service.list('user-1', 'token-1', query)).resolves.toBe(
      response,
    );
    expect(repository.list).toHaveBeenCalledWith('user-1', 'token-1', query);
  });

  it('returns an application by id', async () => {
    const { repository, service } = setup();
    repository.findById.mockResolvedValue(application);

    await expect(
      service.get('user-1', 'token-1', application.id),
    ).resolves.toBe(application);
  });

  it('returns 404 when the application is missing', async () => {
    const { repository, service } = setup();
    repository.findById.mockResolvedValue(null);

    await expect(
      service.get('user-1', 'token-1', application.id),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('delegates create with the verified user and token', async () => {
    const { repository, service } = setup();
    const input: CreateApplication = { company: 'Acme', title: 'Engineer' };
    repository.create.mockResolvedValue(application);

    await expect(
      service.create('user-1', 'token-1', input),
    ).resolves.toBe(application);
    expect(repository.create).toHaveBeenCalledWith(
      'user-1',
      'token-1',
      input,
    );
  });

  it('returns 404 when updating a missing application', async () => {
    const { repository, service } = setup();
    const input: UpdateApplication = { status: 'applied' };
    repository.update.mockResolvedValue(null);

    await expect(
      service.update('user-1', 'token-1', application.id, input),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns the updated application', async () => {
    const { repository, service } = setup();
    const updated = { ...application, status: 'applied' as const };
    repository.update.mockResolvedValue(updated);

    await expect(
      service.update('user-1', 'token-1', application.id, {
        status: 'applied',
      }),
    ).resolves.toBe(updated);
  });

  it('returns 404 when deleting a missing application', async () => {
    const { repository, service } = setup();
    repository.remove.mockResolvedValue(false);

    await expect(
      service.remove('user-1', 'token-1', application.id),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('resolves after deleting an application', async () => {
    const { repository, service } = setup();
    repository.remove.mockResolvedValue(true);

    await expect(
      service.remove('user-1', 'token-1', application.id),
    ).resolves.toBeUndefined();
  });
});
