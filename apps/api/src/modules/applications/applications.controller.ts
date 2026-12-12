import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  apiErrorSchema,
  applicationBoardResponseSchema,
  applicationListQuerySchema,
  applicationListResponseSchema,
  applicationSchema,
  createApplicationSchema,
  statusTimelineResponseSchema,
  updateApplicationSchema,
  type Application,
  type ApplicationBoardResponse,
  type ApplicationListQuery,
  type ApplicationListResponse,
  type CreateApplication,
  type StatusTimelineResponse,
  type UpdateApplication,
} from '@rolecoast/contracts';
import { z } from 'zod';
import type { AuthenticatedUser } from '../../common/auth/auth-user.js';
import { AccessToken } from '../../common/decorators/access-token.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ApplicationsService } from './applications.service.js';

const idSchema = z.uuid();

@ApiTags('Applications')
@ApiBearerAuth('supabase')
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Get()
  @ApiOkResponse({ standardSchema: applicationListResponseSchema })
  @ApiUnauthorizedResponse({ standardSchema: apiErrorSchema })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @AccessToken() accessToken: string,
    @Query({ schema: applicationListQuerySchema }) query: ApplicationListQuery,
  ): Promise<ApplicationListResponse> {
    return this.applications.list(user.id, accessToken, query);
  }

  @Post()
  @ApiCreatedResponse({ standardSchema: applicationSchema })
  @ApiBadRequestResponse({ standardSchema: apiErrorSchema })
  @ApiUnauthorizedResponse({ standardSchema: apiErrorSchema })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @AccessToken() accessToken: string,
    @Body({ schema: createApplicationSchema }) input: CreateApplication,
  ): Promise<Application> {
    return this.applications.create(user.id, accessToken, input);
  }

  @Get('board')
  @ApiOkResponse({ standardSchema: applicationBoardResponseSchema })
  @ApiUnauthorizedResponse({ standardSchema: apiErrorSchema })
  board(
    @CurrentUser() user: AuthenticatedUser,
    @AccessToken() accessToken: string,
  ): Promise<ApplicationBoardResponse> {
    return this.applications.board(user.id, accessToken);
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ standardSchema: applicationSchema })
  @ApiNotFoundResponse({ standardSchema: apiErrorSchema })
  @ApiUnauthorizedResponse({ standardSchema: apiErrorSchema })
  get(
    @CurrentUser() user: AuthenticatedUser,
    @AccessToken() accessToken: string,
    @Param('id', { schema: idSchema }) id: string,
  ): Promise<Application> {
    return this.applications.get(user.id, accessToken, id);
  }

  @Get(':id/timeline')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ standardSchema: statusTimelineResponseSchema })
  @ApiNotFoundResponse({ standardSchema: apiErrorSchema })
  @ApiUnauthorizedResponse({ standardSchema: apiErrorSchema })
  timeline(
    @CurrentUser() user: AuthenticatedUser,
    @AccessToken() accessToken: string,
    @Param('id', { schema: idSchema }) id: string,
  ): Promise<StatusTimelineResponse> {
    return this.applications.timeline(user.id, accessToken, id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ standardSchema: applicationSchema })
  @ApiBadRequestResponse({ standardSchema: apiErrorSchema })
  @ApiNotFoundResponse({ standardSchema: apiErrorSchema })
  @ApiUnauthorizedResponse({ standardSchema: apiErrorSchema })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @AccessToken() accessToken: string,
    @Param('id', { schema: idSchema }) id: string,
    @Body({ schema: updateApplicationSchema }) input: UpdateApplication,
  ): Promise<Application> {
    return this.applications.update(user.id, accessToken, id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ standardSchema: apiErrorSchema })
  @ApiUnauthorizedResponse({ standardSchema: apiErrorSchema })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @AccessToken() accessToken: string,
    @Param('id', { schema: idSchema }) id: string,
  ): Promise<void> {
    await this.applications.remove(user.id, accessToken, id);
  }
}
