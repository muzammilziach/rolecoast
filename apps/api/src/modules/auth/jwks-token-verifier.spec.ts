import {
  SignJWT,
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
} from 'jose';
import { beforeAll, describe, expect, it } from 'vitest';
import { JwksTokenVerifier } from './jwks-token-verifier.js';

const issuer = 'https://test.supabase.co/auth/v1';
const audience = 'authenticated';
const userId = '11111111-1111-4111-8111-111111111111';

let verifier: JwksTokenVerifier;
let privateKey: CryptoKey;

beforeAll(async () => {
  const pair = await generateKeyPair('ES256');
  privateKey = pair.privateKey;

  const publicJwk = await exportJWK(pair.publicKey);
  const keySet = createLocalJWKSet({
    keys: [{ ...publicJwk, alg: 'ES256', use: 'sig' }],
  });

  verifier = new JwksTokenVerifier(keySet, issuer);
});

function baseToken(): SignJWT {
  return new SignJWT({ email: 'user@example.test' })
    .setProtectedHeader({ alg: 'ES256' })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime('1h');
}

describe('JwksTokenVerifier', () => {
  it('returns the user id and email', async () => {
    await expect(verifier.verify(await baseToken().sign(privateKey))).resolves.toEqual(
      { id: userId, email: 'user@example.test' },
    );
  });

  it('returns null when the email claim is absent', async () => {
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES256' })
      .setIssuer(issuer)
      .setAudience(audience)
      .setSubject(userId)
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(privateKey);

    await expect(verifier.verify(token)).resolves.toEqual({
      id: userId,
      email: null,
    });
  });

  it('rejects a wrong issuer', async () => {
    const token = await baseToken()
      .setIssuer('https://evil.test/auth/v1')
      .sign(privateKey);

    await expect(verifier.verify(token)).rejects.toThrow();
  });

  it('rejects a wrong audience', async () => {
    const token = await baseToken().setAudience('anon').sign(privateKey);

    await expect(verifier.verify(token)).rejects.toThrow();
  });

  it('rejects an expired token', async () => {
    const token = await baseToken()
      .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 3600)
      .sign(privateKey);

    await expect(verifier.verify(token)).rejects.toThrow();
  });

  it('rejects a missing subject', async () => {
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES256' })
      .setIssuer(issuer)
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(privateKey);

    await expect(verifier.verify(token)).rejects.toThrow();
  });

  it('rejects a symmetric token', async () => {
    const secret = new TextEncoder().encode('a'.repeat(32));
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuer(issuer)
      .setAudience(audience)
      .setSubject(userId)
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(secret);

    await expect(verifier.verify(token)).rejects.toThrow();
  });
});
