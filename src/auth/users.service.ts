import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Role } from './auth.types';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
}

const seed = (id: string, email: string, password: string, role: Role): UserRecord => ({
  id,
  email,
  passwordHash: bcrypt.hashSync(password, 10),
  role,
});

/**
 * Demo user store. Swap for a repository backed by PostgreSQL in a real service;
 * the rest of the auth flow does not change.
 */
@Injectable()
export class UsersService {
  private readonly users: UserRecord[] = [
    seed('u1', 'admin@example.com', 'Admin#Demo2025', 'admin'),
    seed('u2', 'editor@example.com', 'Editor#Demo2025', 'editor'),
    seed('u3', 'viewer@example.com', 'Viewer#Demo2025', 'viewer'),
  ];

  findByEmail(email: string): UserRecord | undefined {
    const normalised = email.trim().toLowerCase();
    return this.users.find((u) => u.email === normalised);
  }
}
