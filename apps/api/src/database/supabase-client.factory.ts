import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types.js';

@Injectable()
export class SupabaseClientFactory {
  constructor(private readonly config: ConfigService) {}

  forUser(accessToken: string): SupabaseClient<Database> {
    return createClient<Database>(
      this.config.getOrThrow<string>('SUPABASE_URL'),
      this.config.getOrThrow<string>('SUPABASE_PUBLISHABLE_KEY'),
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
        global: {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      },
    );
  }
}
