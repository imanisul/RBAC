import api from './api';
import { User, ApiResponse } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<ApiResponse<LoginResponse>> => {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  logout: async (): Promise<ApiResponse> => {
    const { data } = await api.post('/auth/logout');
    return data;
  },

  refresh: async (): Promise<ApiResponse<{ accessToken: string }>> => {
    const { data } = await api.post('/auth/refresh');
    return data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const { data } = await api.get('/auth/me');
    return data;
  },
};
