import type { AuthenticatedUser } from './auth-user.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
    accessToken?: string;
  }
}
