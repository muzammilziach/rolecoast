import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  Application,
  ApplicationBoardResponse,
  ApplicationListQuery,
  ApplicationListResponse,
  CreateApplication,
  StatusTimelineResponse,
  UpdateApplication,
} from '@rolecoast/contracts';
import { ApplicationsRepository } from './applications.repository.js';

@Injectable()
export class ApplicationsService {
  constructor(private readonly applications: ApplicationsRepository) {}

  list(
    userId: string,
    accessToken: string,
    query: ApplicationListQuery,
  ): Promise<ApplicationListResponse> {
    return this.applications.list(userId, accessToken, query);
  }

  board(
    userId: string,
    accessToken: string,
  ): Promise<ApplicationBoardResponse> {
    return this.applications.board(userId, accessToken);
  }

  async get(
    userId: string,
    accessToken: string,
    id: string,
  ): Promise<Application> {
    const application = await this.applications.findById(
      userId,
      accessToken,
      id,
    );

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return application;
  }

  create(
    userId: string,
    accessToken: string,
    input: CreateApplication,
  ): Promise<Application> {
    return this.applications.create(userId, accessToken, input);
  }

  async timeline(
    userId: string,
    accessToken: string,
    id: string,
  ): Promise<StatusTimelineResponse> {
    const application = await this.applications.findById(
      userId,
      accessToken,
      id,
    );

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return this.applications.timeline(userId, accessToken, id);
  }

  async update(
    userId: string,
    accessToken: string,
    id: string,
    input: UpdateApplication,
  ): Promise<Application> {
    const application = await this.applications.update(
      userId,
      accessToken,
      id,
      input,
    );

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return application;
  }

  async remove(
    userId: string,
    accessToken: string,
    id: string,
  ): Promise<void> {
    const deleted = await this.applications.remove(userId, accessToken, id);

    if (!deleted) {
      throw new NotFoundException('Application not found');
    }
  }
}
