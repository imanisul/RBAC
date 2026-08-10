import api from './api';
import { AuditLog, PaginatedResponse } from '@/types';

export interface GetAuditLogsQuery {
  page?: number;
  limit?: number;
  search?: string;
  action?: string;
  resource?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export const auditLogService = {
  getAuditLogs: async (query?: GetAuditLogsQuery): Promise<PaginatedResponse<AuditLog>> => {
    const params = new URLSearchParams();
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const { data } = await api.get(`/audit-logs?${params.toString()}`);
    return data;
  },
};
