import { Module } from '@nestjs/common';
import { SupabaseClientFactory } from './supabase-client.factory.js';

@Module({
  providers: [SupabaseClientFactory],
  exports: [SupabaseClientFactory],
})
export class DatabaseModule {}
