import api from './api';
import { Task, PaginatedResponse, TaskStatus, TaskPriority } from '@/types';

export interface GetTasksQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
  projectId?: string;
  assignedTo?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId: string;
  assignedTo?: string;
  dueDate?: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId?: string;
  assignedTo?: string;
  dueDate?: string;
}

export const taskService = {
  getTasks: async (query?: GetTasksQuery): Promise<PaginatedResponse<Task>> => {
    const params = new URLSearchParams();
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const { data } = await api.get(`/tasks?${params.toString()}`);
    return data;
  },

  getTaskById: async (id: string): Promise<{ success: boolean; data: Task }> => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  createTask: async (payload: CreateTaskPayload): Promise<{ success: boolean; data: Task; message: string }> => {
    const { data } = await api.post('/tasks', payload);
    return data;
  },

  updateTask: async (id: string, payload: UpdateTaskPayload): Promise<{ success: boolean; data: Task; message: string }> => {
    const { data } = await api.patch(`/tasks/${id}`, payload);
    return data;
  },

  deleteTask: async (id: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },

  updateTaskStatus: async (id: string, status: TaskStatus): Promise<{ success: boolean; data: Task; message: string }> => {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    return data;
  },
};
