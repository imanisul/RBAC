import api from './api';
import { User, PaginatedResponse, UserRole } from '@/types';

export interface GetUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: boolean | string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
}

export const userService = {
  getUsers: async (query?: GetUsersQuery): Promise<PaginatedResponse<User>> => {
    const params = new URLSearchParams();
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const { data } = await api.get(`/users?${params.toString()}`);
    return data;
  },

  getUserById: async (id: string): Promise<{ success: boolean; data: User }> => {
    const { data } = await api.get(`/users/${id}`);
    return data;
  },

  createUser: async (payload: CreateUserPayload): Promise<{ success: boolean; data: User; message: string }> => {
    const { data } = await api.post('/users', payload);
    return data;
  },

  updateUser: async (id: string, payload: UpdateUserPayload): Promise<{ success: boolean; data: User; message: string }> => {
    const { data } = await api.patch(`/users/${id}`, payload);
    return data;
  },

  deleteUser: async (id: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  },

  changeRole: async (id: string, role: UserRole): Promise<{ success: boolean; data: User; message: string }> => {
    const { data } = await api.patch(`/users/${id}/role`, { role });
    return data;
  },

  changeStatus: async (id: string, isActive: boolean): Promise<{ success: boolean; data: User; message: string }> => {
    const { data } = await api.patch(`/users/${id}/status`, { isActive });
    return data;
  },
};
