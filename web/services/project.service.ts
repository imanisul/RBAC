import api from './api';
import { Project, PaginatedResponse, ProjectStatus } from '@/types';

export interface GetProjectsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface CreateProjectPayload {
  name: string;
  description: string;
  status?: ProjectStatus;
  members: string[]; // User IDs
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}

export const projectService = {
  getProjects: async (query?: GetProjectsQuery): Promise<PaginatedResponse<Project>> => {
    const params = new URLSearchParams();
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const { data } = await api.get(`/projects?${params.toString()}`);
    return data;
  },

  getProjectById: async (id: string): Promise<{ success: boolean; data: Project }> => {
    const { data } = await api.get(`/projects/${id}`);
    return data;
  },

  createProject: async (payload: CreateProjectPayload): Promise<{ success: boolean; data: Project; message: string }> => {
    const { data } = await api.post('/projects', payload);
    return data;
  },

  updateProject: async (id: string, payload: UpdateProjectPayload): Promise<{ success: boolean; data: Project; message: string }> => {
    const { data } = await api.patch(`/projects/${id}`, payload);
    return data;
  },

  deleteProject: async (id: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
  },

  addMember: async (projectId: string, userId: string, role: string = 'MEMBER'): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.post(`/projects/${projectId}/members`, { userId, role });
    return data;
  },

  removeMember: async (projectId: string, userId: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.delete(`/projects/${projectId}/members/${userId}`);
    return data;
  },
};
