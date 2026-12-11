export interface AuthenticatedUser {
  id: string;
  email: string | null;
}

export interface AuthVerifier {
  verify(accessToken: string): Promise<AuthenticatedUser>;
}

export const AUTH_VERIFIER = Symbol('AUTH_VERIFIER');
