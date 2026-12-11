import { Inject, Injectable } from '@nestjs/common';
import { jwtVerify, type JWTVerifyGetKey } from 'jose';
import { z } from 'zod';
import type {
  AuthenticatedUser,
  AuthVerifier,
} from '../../common/auth/auth-user.js';

export const SUPABASE_JWKS = Symbol('SUPABASE_JWKS');
export const SUPABASE_ISSUER = Symbol('SUPABASE_ISSUER');

const claimsSchema = z.object({
  sub: z.uuid(),
  email: z.email().nullable().optional(),
});

@Injectable()
export class JwksTokenVerifier implements AuthVerifier {
  constructor(
    @Inject(SUPABASE_JWKS) private readonly keySet: JWTVerifyGetKey,
    @Inject(SUPABASE_ISSUER) private readonly issuer: string,
  ) {}

  async verify(accessToken: string): Promise<AuthenticatedUser> {
    const { payload } = await jwtVerify(accessToken, this.keySet, {
      issuer: this.issuer,
      audience: 'authenticated',
      algorithms: ['ES256', 'RS256'],
    });

    const claims = claimsSchema.safeParse(payload);
    if (!claims.success) {
      throw new Error('Invalid token claims');
    }

    return {
      id: claims.data.sub,
      email: claims.data.email ?? null,
    };
  }
}
