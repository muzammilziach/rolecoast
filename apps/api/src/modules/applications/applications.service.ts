import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  Application,
  ApplicationListQuery,
  ApplicationListResponse,
  CreateApplication,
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
