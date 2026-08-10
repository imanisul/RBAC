import { Request } from 'express';
import { UserRole, ProjectStatus, TaskStatus, TaskPriority, AuditAction } from '../config/constants';

// ─── User Types ──────────────────────────────────────────────
export interface IUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserPublic {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ─── RefreshToken Types ──────────────────────────────────────
export interface IRefreshToken {
  _id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
}

// ─── Project Types ───────────────────────────────────────────
export interface IProject {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdBy: string;
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ─── Task Types ──────────────────────────────────────────────
export interface ITask {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assignedTo?: string;
  createdBy: string;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ─── AuditLog Types ─────────────────────────────────────────
export interface IAuditLog {
  _id: string;
  userId?: string;
  action: AuditAction;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

// ─── Request Types ──────────────────────────────────────────
export interface AuthenticatedRequest extends Request {
  user?: IUserPublic;
}

// ─── API Response Types ─────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Array<{ field?: string; message: string }>;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

// ─── Token Types ─────────────────────────────────────────────
export interface TokenPayload {
  userId: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
