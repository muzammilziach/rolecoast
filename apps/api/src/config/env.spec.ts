import { describe, expect, it } from 'vitest';
import { envSchema } from './env.js';

const supabase = {
  SUPABASE_URL: 'https://test.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'publishable-key',
};

describe('envSchema', () => {
  it('applies development defaults', () => {
    expect(envSchema.parse(supabase)).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3001,
      WEB_ORIGIN: 'http://localhost:3000',
    });
  });

  it('requires the Supabase URL and publishable key', () => {
    expect(() => envSchema.parse({})).toThrow();
  });

  it('coerces the port', () => {
    expect(envSchema.parse({ ...supabase, PORT: '4000' }).PORT).toBe(4000);
  });

  it('treats an empty secret key as unset', () => {
    expect(envSchema.parse({ ...supabase, SUPABASE_SECRET_KEY: '' })
      .SUPABASE_SECRET_KEY).toBeUndefined();
  });

  it('rejects an invalid port', () => {
    expect(() =>
      envSchema.parse({ ...supabase, PORT: 'not-a-number' }),
    ).toThrow();
  });

  it('rejects an invalid web origin', () => {
    expect(() =>
      envSchema.parse({ ...supabase, WEB_ORIGIN: 'not a url' }),
    ).toThrow();
  });

  it('requires the secret key in production', () => {
    expect(() =>
      envSchema.parse({ ...supabase, NODE_ENV: 'production' }),
    ).toThrow(/SUPABASE_SECRET_KEY is required in production/);
  });
});
