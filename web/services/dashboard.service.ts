import api from './api';
import { ApiResponse, DashboardStats } from '@/types';

export const dashboardService = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const { data } = await api.get('/dashboard/stats');
    return data;
  },
};
