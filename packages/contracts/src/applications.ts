import { z } from 'zod';

export const APPLICATION_STATUSES = [
  'wishlist',
  'applied',
  'in_progress',
  'assessment',
  'first_interview',
  'second_interview',
  'last_interview',
  'offer',
  'selected',
  'rejected',
  'withdrawn',
  'no_response',
] as const;
export const applicationStatusSchema = z.enum(APPLICATION_STATUSES);
export type ApplicationStatus = z.infer<typeof applicationStatusSchema>;

export const WORK_MODES = ['onsite', 'hybrid', 'remote'] as const;
export const workModeSchema = z.enum(WORK_MODES);
export type WorkMode = z.infer<typeof workModeSchema>;

export const PRIORITIES = ['low', 'medium', 'high'] as const;
export const prioritySchema = z.enum(PRIORITIES);
export type Priority = z.infer<typeof prioritySchema>;

export const APPLICATION_SORTS = [
  'updated_desc',
  'updated_asc',
  'applied_desc',
  'applied_asc',
  'deadline_asc',
  'company_asc',
  'company_desc',
] as const;
export const applicationSortSchema = z.enum(APPLICATION_SORTS);
export type ApplicationSort = z.infer<typeof applicationSortSchema>;
export const DEFAULT_APPLICATION_SORT: ApplicationSort = 'updated_desc';

const httpUrl = z
  .string()
  .trim()
  .pipe(z.url({ protocol: /^https?$/ }));

const salaryAmount = z
  .number()
  .int()
  .min(0, 'Must be zero or more')
  .max(2_000_000_000, 'Amount is too large');

const currencyInput = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(
    z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code'),
  );

const dateOnly = z.iso.date();
const timestamp = z.iso.datetime();

function validSalaryRange(value: {
  salaryMin?: number | null;
  salaryMax?: number | null;
}): boolean {
  return (
    value.salaryMin == null ||
    value.salaryMax == null ||
    value.salaryMin <= value.salaryMax
  );
}

const salaryRangeIssue = {
  message: 'Minimum salary cannot exceed maximum salary',
  path: ['salaryMax'],
};

export const applicationSchema = z.object({
  id: z.uuid(),
  company: z.string(),
  title: z.string(),
  jobUrl: z.url({ protocol: /^https?$/ }).nullable(),
  jobDescription: z.string().nullable(),
  location: z.string().nullable(),
  workMode: workModeSchema.nullable(),
  source: z.string().nullable(),
  status: applicationStatusSchema,
  priority: prioritySchema.nullable(),
  salaryMin: salaryAmount.nullable(),
  salaryMax: salaryAmount.nullable(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  appliedAt: dateOnly.nullable(),
  deadlineAt: dateOnly.nullable(),
  archivedAt: timestamp.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});
export type Application = z.infer<typeof applicationSchema>;

export const applicationListItemSchema = applicationSchema.omit({
  jobDescription: true,
});
export type ApplicationListItem = z.infer<typeof applicationListItemSchema>;

export const createApplicationSchema = z
  .strictObject({
    company: z.string().trim().min(1, 'Required').max(200, 'Too long'),
    title: z.string().trim().min(1, 'Required').max(200, 'Too long'),
    jobUrl: httpUrl.nullish(),
    jobDescription: z
      .string()
      .max(20_000, 'Description is too long')
      .nullish(),
    location: z.string().trim().max(200, 'Too long').nullish(),
    workMode: workModeSchema.nullish(),
    source: z.string().trim().max(200, 'Too long').nullish(),
    status: applicationStatusSchema.optional(),
    priority: prioritySchema.nullish(),
    salaryMin: salaryAmount.nullish(),
    salaryMax: salaryAmount.nullish(),
    currency: currencyInput.optional(),
    appliedAt: dateOnly.nullish(),
    deadlineAt: dateOnly.nullish(),
  })
  .refine(validSalaryRange, salaryRangeIssue);
export type CreateApplication = z.infer<typeof createApplicationSchema>;

export const updateApplicationSchema = z
  .strictObject({
    company: z
      .string()
      .trim()
      .min(1, 'Required')
      .max(200, 'Too long')
      .optional(),
    title: z
      .string()
      .trim()
      .min(1, 'Required')
      .max(200, 'Too long')
      .optional(),
    jobUrl: httpUrl.nullish(),
    jobDescription: z
      .string()
      .max(20_000, 'Description is too long')
      .nullish(),
    location: z.string().trim().max(200, 'Too long').nullish(),
    workMode: workModeSchema.nullish(),
    source: z.string().trim().max(200, 'Too long').nullish(),
    status: applicationStatusSchema.optional(),
    priority: prioritySchema.nullish(),
    salaryMin: salaryAmount.nullish(),
    salaryMax: salaryAmount.nullish(),
    currency: currencyInput.optional(),
    appliedAt: dateOnly.nullish(),
    deadlineAt: dateOnly.nullish(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    { message: 'Provide at least one field', path: [] },
  )
  .refine(validSalaryRange, salaryRangeIssue);
export type UpdateApplication = z.infer<typeof updateApplicationSchema>;

export const applicationListQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  sort: applicationSortSchema.default(DEFAULT_APPLICATION_SORT),
});
export type ApplicationListQuery = z.infer<typeof applicationListQuerySchema>;

export const applicationListResponseSchema = z.object({
  items: z.array(applicationListItemSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});
export type ApplicationListResponse = z.infer<
  typeof applicationListResponseSchema
>;

export const applicationBoardResponseSchema = z.object({
  items: z.array(applicationListItemSchema),
  total: z.number().int().nonnegative(),
  truncated: z.boolean(),
});
export type ApplicationBoardResponse = z.infer<
  typeof applicationBoardResponseSchema
>;

export const statusEventSchema = z.object({
  id: z.uuid(),
  fromStatus: applicationStatusSchema.nullable(),
  toStatus: applicationStatusSchema,
  changedAt: timestamp,
});
export type StatusEvent = z.infer<typeof statusEventSchema>;

export const statusTimelineResponseSchema = z.object({
  items: z.array(statusEventSchema),
});
export type StatusTimelineResponse = z.infer<
  typeof statusTimelineResponseSchema
>;
