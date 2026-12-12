import { NotFoundException } from '@nestjs/common';
import type {
  Application,
  ApplicationBoardResponse,
  ApplicationListQuery,
  ApplicationListResponse,
  CreateApplication,
  StatusTimelineResponse,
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
    board: vi.fn(),
    timeline: vi.fn(),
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

  it('delegates board to the repository', async () => {
    const { repository, service } = setup();
    const response: ApplicationBoardResponse = {
      items: [],
      total: 0,
      truncated: false,
    };
    repository.board.mockResolvedValue(response);

    await expect(service.board('user-1', 'token-1')).resolves.toBe(response);
    expect(repository.board).toHaveBeenCalledWith('user-1', 'token-1');
  });

  it('delegates timeline after confirming the application exists', async () => {
    const { repository, service } = setup();
    const timeline: StatusTimelineResponse = {
      items: [
        {
          id: '33333333-3333-4333-8333-333333333333',
          fromStatus: null,
          toStatus: 'wishlist',
          changedAt: '2026-12-11T00:00:00.000Z',
        },
      ],
    };
    repository.findById.mockResolvedValue(application);
    repository.timeline.mockResolvedValue(timeline);

    await expect(
      service.timeline('user-1', 'token-1', application.id),
    ).resolves.toBe(timeline);
    expect(repository.timeline).toHaveBeenCalledWith(
      'user-1',
      'token-1',
      application.id,
    );
  });

  it('returns 404 for the timeline of a missing application', async () => {
    const { repository, service } = setup();
    repository.findById.mockResolvedValue(null);

    await expect(
      service.timeline('user-1', 'token-1', application.id),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.timeline).not.toHaveBeenCalled();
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
