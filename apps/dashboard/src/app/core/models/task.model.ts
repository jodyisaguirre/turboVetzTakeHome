import { UserRole } from './auth.model';

export type TaskStatus =
  | 'TODO'
  | 'IN_PROGRESS'
  | 'DONE';

export interface TaskUser {
  id: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface TaskOrganization {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: TaskStatus;
  owner: TaskUser;
  organization: TaskOrganization;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  category?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  category?: string;
  status?: TaskStatus;
}