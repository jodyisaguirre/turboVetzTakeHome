import { UserRole } from './auth.model';

export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE';

export interface AuditUser {
  id: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuditOrganization {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  details: string | null;
  createdAt: string;
  user: AuditUser;
  organization: AuditOrganization | null;
}