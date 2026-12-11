import { z } from 'zod';

export * from './api-error.js';
export * from './auth.js';
export * from './health.js';

export const createApplicationSchema = z.strictObject({
  company: z.string().trim().min(1),
  title: z.string().trim().min(1),
  jobUrl: z.url({ protocol: /^https?$/ }).optional(),
});
export type CreateApplication = z.infer<typeof createApplicationSchema>;
