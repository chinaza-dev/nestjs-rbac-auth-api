import { SetMetadata } from '@nestjs/common';

export type Role = 'admin' | 'editor' | 'viewer';

/** Claims carried in the access token and attached to request.user. */
export interface AuthUser {
  sub: string;
  email: string;
  role: Role;
}

export const ROLES_KEY = 'roles';
export const IS_PUBLIC_KEY = 'isPublic';

/** Restrict a route (or controller) to the given roles. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Skip authentication for a route, e.g. login. Everything else is protected by default. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
