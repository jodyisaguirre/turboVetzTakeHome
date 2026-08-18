import { Role } from '@org/data';

export type UserRole = Role;

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  organizationId: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  organizationId: string;
  exp: number;
  iat?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
}