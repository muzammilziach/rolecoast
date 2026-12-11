import { z } from 'zod';

export const meResponseSchema = z.object({
  userId: z.uuid(),
  email: z.email().nullable(),
});
export type MeResponse = z.infer<typeof meResponseSchema>;
