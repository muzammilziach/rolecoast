import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import type {
  AuthenticatedUser,
  AuthVerifier,
} from '../auth/auth-user.js';
import { AuthGuard } from './auth.guard.js';

const user: AuthenticatedUser = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'user@example.test',
};

function context(
  request: Record<string, unknown>,
  handler = function handler() {},
  controller = class Controller {},
): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

function setup(isPublic = false) {
  const verify = vi.fn<AuthVerifier['verify']>();
  const reflector = {
    getAllAndOverride: vi.fn().mockReturnValue(isPublic),
  } as unknown as Reflector;
  const guard = new AuthGuard(reflector, { verify });

  return { guard, verify };
}

describe('AuthGuard', () => {
  it('skips public routes', async () => {
    const { guard, verify } = setup(true);

    await expect(guard.canActivate(context({ headers: {} }))).resolves.toBe(
      true,
    );
    expect(verify).not.toHaveBeenCalled();
  });

  it('rejects a missing bearer token', async () => {
    const { guard } = setup();

    await expect(
      guard.canActivate(context({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a malformed authorization header', async () => {
    const { guard } = setup();

    await expect(
      guard.canActivate(
        context({ headers: { authorization: 'Token abc' } }),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a token the verifier does not accept', async () => {
    const { guard, verify } = setup();
    verify.mockRejectedValue(new Error('invalid token'));

    await expect(
      guard.canActivate(
        context({ headers: { authorization: 'Bearer bad-token' } }),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('attaches the verified user and token to the request', async () => {
    const { guard, verify } = setup();
    verify.mockResolvedValue(user);
    const request: Record<string, unknown> = {
      headers: { authorization: 'bearer valid-token' },
    };

    await expect(guard.canActivate(context(request))).resolves.toBe(true);
    expect(verify).toHaveBeenCalledWith('valid-token');
    expect(request.user).toEqual(user);
    expect(request.accessToken).toBe('valid-token');
  });
});
