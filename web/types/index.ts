// Shared type definitions for frontend and backend alignment

// ─── Enums ───────────────────────────────────────────────────
export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  EMPLOYEE = 'EMPLOYEE',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

// ─── User Types ──────────────────────────────────────────────
export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Project Types ───────────────────────────────────────────
export interface Project {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdBy: User | string;
  members: (User | string)[];
  createdAt: string;
  updatedAt: string;
}

// ─── Task Types ──────────────────────────────────────────────
export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: Project | string;
  assignedTo?: User | string;
  createdBy: User | string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── AuditLog Types ─────────────────────────────────────────
export interface AuditLog {
  _id: string;
  userId?: User | string;
  action: string;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

// ─── API Response Types ─────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Array<{ field?: string; message: string }>;
  pagination?: PaginationMeta;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Dashboard Types ─────────────────────────────────────────
export interface DashboardStats {
  // Admin
  totalUsers?: number;
  activeUsers?: number;
  totalProjects?: number;
  activeProjects?: number;
  totalTasks?: number;
  completedTasks?: number;
  pendingTasks?: number;

  // Manager
  activeTasks?: number;
  teamSize?: number;

  // Employee
  myTasks?: number;
  inProgressTasks?: number;
  todoTasks?: number;
  myProjects?: number;

  // Common
  recentActivity?: AuditLog[];
}

export interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}
