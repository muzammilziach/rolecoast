import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

export const envSchema = z
  .object({
    NODE_ENV: z.preprocess(
      emptyToUndefined,
      z.enum(['development', 'test', 'production']).default('development'),
    ),
    PORT: z.preprocess(
      emptyToUndefined,
      z.coerce.number().int().min(1).max(65535).default(3001),
    ),
    WEB_ORIGIN: z.preprocess(
      emptyToUndefined,
      z.url().default('http://localhost:3000'),
    ),
    SUPABASE_URL: z.preprocess(emptyToUndefined, z.url()),
    SUPABASE_PUBLISHABLE_KEY: z.preprocess(
      emptyToUndefined,
      z.string().min(1),
    ),
    SUPABASE_SECRET_KEY: z.preprocess(
      emptyToUndefined,
      z.string().min(1).optional(),
    ),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && !env.SUPABASE_SECRET_KEY) {
      ctx.addIssue({
        code: 'custom',
        path: ['SUPABASE_SECRET_KEY'],
        message: 'SUPABASE_SECRET_KEY is required in production',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

// Resolves from both src/ and dist/. Tests never read the development or
// production file; e2e uses the separate test project in .env.test.
const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';

export const envFilePath = fileURLToPath(
  new URL(`../../${envFile}`, import.meta.url),
);
