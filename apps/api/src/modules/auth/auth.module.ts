import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createRemoteJWKSet } from 'jose';
import { AUTH_VERIFIER } from '../../common/auth/auth-user.js';
import { AuthController } from './auth.controller.js';
import {
  JwksTokenVerifier,
  SUPABASE_ISSUER,
  SUPABASE_JWKS,
} from './jwks-token-verifier.js';

@Module({
  controllers: [AuthController],
  providers: [
    {
      provide: SUPABASE_JWKS,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const baseUrl = supabaseBaseUrl(config);
        return createRemoteJWKSet(
          new URL(`${baseUrl}/auth/v1/.well-known/jwks.json`),
        );
      },
    },
    {
      provide: SUPABASE_ISSUER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        `${supabaseBaseUrl(config)}/auth/v1`,
    },
    { provide: AUTH_VERIFIER, useClass: JwksTokenVerifier },
  ],
  exports: [AUTH_VERIFIER],
})
export class AuthModule {}

function supabaseBaseUrl(config: ConfigService): string {
  return config.getOrThrow<string>('SUPABASE_URL').replace(/\/+$/, '');
}
