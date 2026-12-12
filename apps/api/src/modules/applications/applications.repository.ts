import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import type {
  Application,
  ApplicationBoardResponse,
  ApplicationListItem,
  ApplicationListQuery,
  ApplicationListResponse,
  ApplicationSort,
  CreateApplication,
  StatusEvent,
  StatusTimelineResponse,
  UpdateApplication,
} from '@rolecoast/contracts';
import type { PostgrestError } from '@supabase/supabase-js';
import type { Database } from '../../database/database.types.js';
import { SupabaseClientFactory } from '../../database/supabase-client.factory.js';

type ApplicationRow = Database['public']['Tables']['applications']['Row'];
type ApplicationInsert = Database['public']['Tables']['applications']['Insert'];
type ApplicationUpdate = Database['public']['Tables']['applications']['Update'];
type ApplicationSummaryRow = Omit<ApplicationRow, 'job_description'>;
type StatusEventRow = Database['public']['Tables']['status_events']['Row'];
type StatusEventTimelineRow = Pick<
  StatusEventRow,
  'id' | 'from_status' | 'to_status' | 'changed_at'
>;

const SUMMARY_COLUMNS =
  'id, company, title, job_url, location, work_mode, source, status, priority, salary_min, salary_max, currency, applied_at, deadline_at, archived_at, created_at, updated_at';

const BOARD_LIMIT = 500;

const DETAIL_COLUMNS =
  'id, company, title, job_url, job_description, location, work_mode, source, status, priority, salary_min, salary_max, currency, applied_at, deadline_at, archived_at, created_at, updated_at';

interface SortOrder {
  column: keyof ApplicationRow;
  ascending: boolean;
  nullsFirst?: boolean;
}

const SORT_ORDERS: Record<ApplicationSort, SortOrder[]> = {
  updated_desc: [
    { column: 'updated_at', ascending: false },
    { column: 'id', ascending: false },
  ],
  updated_asc: [
    { column: 'updated_at', ascending: true },
    { column: 'id', ascending: true },
  ],
  applied_desc: [
    { column: 'applied_at', ascending: false, nullsFirst: false },
    { column: 'created_at', ascending: false },
  ],
  applied_asc: [
    { column: 'applied_at', ascending: true, nullsFirst: false },
    { column: 'created_at', ascending: true },
  ],
  deadline_asc: [
    { column: 'deadline_at', ascending: true, nullsFirst: false },
    { column: 'created_at', ascending: false },
  ],
  company_asc: [
    { column: 'company', ascending: true },
    { column: 'id', ascending: true },
  ],
  company_desc: [
    { column: 'company', ascending: false },
    { column: 'id', ascending: true },
  ],
};

@Injectable()
export class ApplicationsRepository {
  private readonly logger = new Logger(ApplicationsRepository.name);

  constructor(private readonly clients: SupabaseClientFactory) {}

  async list(
    userId: string,
    accessToken: string,
    query: ApplicationListQuery,
  ): Promise<ApplicationListResponse> {
    const client = this.clients.forUser(accessToken);
    let builder = client
      .from('applications')
      .select(SUMMARY_COLUMNS, { count: 'exact' })
      .eq('user_id', userId)
      .is('archived_at', null);

    for (const order of SORT_ORDERS[query.sort]) {
      builder = builder.order(order.column, {
        ascending: order.ascending,
        nullsFirst: order.nullsFirst ?? false,
      });
    }

    const from = (query.page - 1) * query.pageSize;
    const { data, count, error } = await builder.range(
      from,
      from + query.pageSize - 1,
    );

    this.throwIfError(error);

    const rows = (data ?? []) as unknown as ApplicationSummaryRow[];

    return {
      items: rows.map((row) => this.toListItem(row)),
      page: query.page,
      pageSize: query.pageSize,
      total: count ?? 0,
    };
  }

  async board(
    userId: string,
    accessToken: string,
  ): Promise<ApplicationBoardResponse> {
    const client = this.clients.forUser(accessToken);
    const { data, count, error } = await client
      .from('applications')
      .select(SUMMARY_COLUMNS, { count: 'exact' })
      .eq('user_id', userId)
      .is('archived_at', null)
      .order('updated_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(BOARD_LIMIT);

    this.throwIfError(error);

    const rows = (data ?? []) as unknown as ApplicationSummaryRow[];

    return {
      items: rows.map((row) => this.toListItem(row)),
      total: count ?? 0,
      truncated: (count ?? 0) > rows.length,
    };
  }

  async timeline(
    userId: string,
    accessToken: string,
    applicationId: string,
  ): Promise<StatusTimelineResponse> {
    const client = this.clients.forUser(accessToken);
    const { data, error } = await client
      .from('status_events')
      .select('id, from_status, to_status, changed_at')
      .eq('user_id', userId)
      .eq('application_id', applicationId)
      .order('changed_at', { ascending: true })
      .order('id', { ascending: true });

    this.throwIfError(error);

    const rows = (data ?? []) as unknown as StatusEventTimelineRow[];

    return { items: rows.map((row) => this.toStatusEvent(row)) };
  }

  async findById(
    userId: string,
    accessToken: string,
    id: string,
  ): Promise<Application | null> {
    const client = this.clients.forUser(accessToken);
    const { data, error } = await client
      .from('applications')
      .select(DETAIL_COLUMNS)
      .eq('id', id)
      .eq('user_id', userId)
      .maybeSingle();

    this.throwIfError(error);

    return data ? this.toApplication(data as ApplicationRow) : null;
  }

  async create(
    userId: string,
    accessToken: string,
    input: CreateApplication,
  ): Promise<Application> {
    const client = this.clients.forUser(accessToken);

    const insert: ApplicationInsert = {
      user_id: userId,
      company: input.company,
      title: input.title,
      job_url: input.jobUrl ?? null,
      job_description: input.jobDescription ?? null,
      location: input.location ?? null,
      work_mode: input.workMode ?? null,
      source: input.source ?? null,
      priority: input.priority ?? null,
      salary_min: input.salaryMin ?? null,
      salary_max: input.salaryMax ?? null,
      applied_at: input.appliedAt ?? null,
      deadline_at: input.deadlineAt ?? null,
    };

    if (input.status !== undefined) insert.status = input.status;
    if (input.currency !== undefined) insert.currency = input.currency;

    const { data, error } = await client
      .from('applications')
      .insert(insert)
      .select(DETAIL_COLUMNS)
      .single();

    this.throwIfError(error);

    return this.toApplication(data as ApplicationRow);
  }

  async update(
    userId: string,
    accessToken: string,
    id: string,
    input: UpdateApplication,
  ): Promise<Application | null> {
    const client = this.clients.forUser(accessToken);
    const patch: ApplicationUpdate = {};

    if (input.company !== undefined) patch.company = input.company;
    if (input.title !== undefined) patch.title = input.title;
    if (input.jobUrl !== undefined) patch.job_url = input.jobUrl;
    if (input.jobDescription !== undefined) {
      patch.job_description = input.jobDescription;
    }
    if (input.location !== undefined) patch.location = input.location;
    if (input.workMode !== undefined) patch.work_mode = input.workMode;
    if (input.source !== undefined) patch.source = input.source;
    if (input.status !== undefined) patch.status = input.status;
    if (input.priority !== undefined) patch.priority = input.priority;
    if (input.salaryMin !== undefined) patch.salary_min = input.salaryMin;
    if (input.salaryMax !== undefined) patch.salary_max = input.salaryMax;
    if (input.currency !== undefined) patch.currency = input.currency;
    if (input.appliedAt !== undefined) patch.applied_at = input.appliedAt;
    if (input.deadlineAt !== undefined) patch.deadline_at = input.deadlineAt;

    const { data, error } = await client
      .from('applications')
      .update(patch)
      .eq('id', id)
      .eq('user_id', userId)
      .select(DETAIL_COLUMNS)
      .maybeSingle();

    this.throwIfError(error);

    return data ? this.toApplication(data as ApplicationRow) : null;
  }

  async remove(
    userId: string,
    accessToken: string,
    id: string,
  ): Promise<boolean> {
    const client = this.clients.forUser(accessToken);
    const { data, error } = await client
      .from('applications')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select('id')
      .maybeSingle();

    this.throwIfError(error);

    return data !== null;
  }

  private throwIfError(error: PostgrestError | null): void {
    if (!error) return;

    if (error.code === '23514') {
      throw new BadRequestException('The application data is invalid.');
    }

    if (error.code === '23505') {
      throw new ConflictException('That record already exists.');
    }

    this.logger.error(`Application database error: ${error.code ?? 'unknown'}`);
    throw new InternalServerErrorException(
      'Application data could not be processed.',
    );
  }

  private toStatusEvent(row: StatusEventTimelineRow): StatusEvent {
    return {
      id: row.id,
      fromStatus: row.from_status,
      toStatus: row.to_status,
      changedAt: toIso(row.changed_at),
    };
  }

  private toApplication(row: ApplicationRow): Application {
    return {
      id: row.id,
      company: row.company,
      title: row.title,
      jobUrl: row.job_url,
      jobDescription: row.job_description,
      location: row.location,
      workMode: row.work_mode,
      source: row.source,
      status: row.status,
      priority: row.priority,
      salaryMin: row.salary_min,
      salaryMax: row.salary_max,
      currency: row.currency,
      appliedAt: row.applied_at,
      deadlineAt: row.deadline_at,
      archivedAt: toIso(row.archived_at),
      createdAt: toIso(row.created_at),
      updatedAt: toIso(row.updated_at),
    };
  }

  private toListItem(row: ApplicationSummaryRow): ApplicationListItem {
    return {
      id: row.id,
      company: row.company,
      title: row.title,
      jobUrl: row.job_url,
      location: row.location,
      workMode: row.work_mode,
      source: row.source,
      status: row.status,
      priority: row.priority,
      salaryMin: row.salary_min,
      salaryMax: row.salary_max,
      currency: row.currency,
      appliedAt: row.applied_at,
      deadlineAt: row.deadline_at,
      archivedAt: toIso(row.archived_at),
      createdAt: toIso(row.created_at),
      updatedAt: toIso(row.updated_at),
    };
  }
}

function toIso(value: string): string;
function toIso(value: string | null): string | null;
function toIso(value: string | null): string | null {
  return value ? new Date(value).toISOString() : null;
}
