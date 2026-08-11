'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, MoreVertical, Edit2, Shield, Calendar, Users as UsersIcon, Trash2, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';

import { projectService } from '@/services/project.service';
import { userService } from '@/services/user.service';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole, ProjectStatus, Project, ApiError } from '@/types';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';

// Schema for create/edit
const projectSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  status: z.nativeEnum(ProjectStatus),
  members: z.array(z.string()).min(1, 'At least one member is required'),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function ProjectsPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  
  // State
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Fetch projects
  const { data: response, isLoading } = useQuery({
    queryKey: ['projects', { page, search, status: statusFilter }],
    queryFn: () => projectService.getProjects({ page, limit: 12, search, status: statusFilter }),
  });

  // Fetch users for member selection
  const { data: usersResponse } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: () => userService.getUsers({ limit: 100 }), // Get up to 100 users for the dropdown
    enabled: isModalOpen, // Only fetch when modal is open
  });

  const availableUsers = usersResponse?.data || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: ProjectFormValues) => projectService.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created successfully');
      closeModal();
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to create project');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProjectFormValues> }) => projectService.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project updated successfully');
      closeModal();
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to update project');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: projectService.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to delete project');
    },
  });

  // Form setup
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { 
      status: ProjectStatus.PLANNING,
      members: currentUser ? [currentUser._id] : []
    },
  });

  const selectedMembers: string[] = watch('members') || [];

  const openCreateModal = () => {
    setEditingProject(null);
    reset({ 
      name: '', 
      description: '', 
      status: ProjectStatus.PLANNING,
      members: currentUser ? [currentUser._id] : [] 
    });
    setIsModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    reset({
      name: project.name,
      description: project.description,
      status: project.status,
      members: project.members.map((m: { _id?: string } | string) => typeof m === 'string' ? m : m._id),
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
    reset();
  };

  const onSubmit = (data: ProjectFormValues) => {
    if (editingProject) {
      updateMutation.mutate({ id: editingProject._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset to page 1 on search
    queryClient.invalidateQueries({ queryKey: ['projects'] });
  };

  const projects = response?.data || [];
  const meta = response?.pagination;

  const canCreate = currentUser?.role === UserRole.ADMIN || currentUser?.role === UserRole.MANAGER;

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case ProjectStatus.ACTIVE: return 'success';
      case ProjectStatus.PLANNING: return 'info';
      case ProjectStatus.ON_HOLD: return 'warning';
      case ProjectStatus.COMPLETED: return 'default';
      case ProjectStatus.ARCHIVED: return 'danger';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Projects"
        description="Manage your team's projects and track progress."
        actions={
          canCreate && (
            <Button onClick={openCreateModal}>
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          )
        }
      />

      {/* Filters */}
      <Card className="p-4 flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search projects..." 
              className="w-full h-10 pl-9 pr-4 rounded-md border border-white/10 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
        
        <div className="w-full sm:w-48">
          <Select 
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'Planning', value: ProjectStatus.PLANNING },
              { label: 'Active', value: ProjectStatus.ACTIVE },
              { label: 'On Hold', value: ProjectStatus.ON_HOLD },
              { label: 'Completed', value: ProjectStatus.COMPLETED },
            ]}
          />
        </div>
      </Card>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="h-64">
              <CardContent className="p-6 h-full flex flex-col">
                <div className="skeleton h-6 w-3/4 mb-4" />
                <div className="skeleton h-4 w-full mb-2" />
                <div className="skeleton h-4 w-5/6 mb-4" />
                <div className="mt-auto flex justify-between items-center">
                  <div className="skeleton h-8 w-24 rounded-full" />
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(j => <div key={j} className="skeleton w-8 h-8 rounded-full border-2 border-white" />)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Card className="py-16 text-center">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white">No projects found</h3>
          <p className="text-slate-500 mt-1 max-w-sm mx-auto">
            {search || statusFilter ? 'Try adjusting your filters.' : 'Get started by creating your first project.'}
          </p>
          {canCreate && !search && !statusFilter && (
            <Button className="mt-6" onClick={openCreateModal}>Create Project</Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project: Project) => (
            <Card key={project._id} className="flex flex-col hover:shadow-md transition-shadow group relative">
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <Badge variant={getStatusBadgeVariant(project.status)}>
                    {project.status.replace('_', ' ')}
                  </Badge>
                  
                  {/* Actions Dropdown / Icons */}
                  {(currentUser?.role === UserRole.ADMIN || (currentUser?.role === UserRole.MANAGER && (project.createdBy as { _id?: string })._id === currentUser?._id)) && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openEditModal(project)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 rounded-md transition-colors"
                        title="Edit Project"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
                            deleteMutation.mutate(project._id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">
                  {project.name}
                </h3>
                <p className="text-slate-600 text-sm mb-6 line-clamp-2 flex-1">
                  {project.description}
                </p>
                
                <div className="mt-auto border-t border-white/10 pt-4 flex items-center justify-between">
                  <div className="flex items-center text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    {format(new Date(project.createdAt), 'MMM d, yyyy')}
                  </div>
                  
                  {/* Team Members */}
                  <div className="flex items-center">
                    <div className="flex -space-x-2 mr-2">
                      {project.members.slice(0, 3).map((member: unknown) => {
                        const m = typeof member === 'string' ? { _id: member, name: 'User' } : member as { _id: string, name?: string };
                        return (
                          <Avatar 
                            key={m._id} 
                            name={m.name || 'User'} 
                            size="sm" 
                            className="border-2 border-white"
                          />
                        );
                      })}
                      {project.members.length > 3 && (
                        <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-xs font-medium text-slate-600">
                          +{project.members.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center pt-4">
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              disabled={meta.page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </Button>
            <div className="flex items-center px-4 text-sm font-medium text-slate-200 bg-slate-900 border border-white/10 rounded-md">
              Page {meta.page} of {meta.totalPages}
            </div>
            <Button 
              variant="outline" 
              disabled={meta.page === meta.totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={closeModal}
        title={editingProject ? 'Edit Project' : 'Create New Project'}
        description={editingProject ? 'Update project details and members.' : 'Set up a new project for your team.'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input 
            label="Project Name" 
            placeholder="e.g. Website Redesign"
            {...register('name')}
            error={errors.name?.message}
          />
          
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-200">Description</label>
            <textarea
              {...register('description')}
              rows={4}
              className="flex w-full rounded-md border border-white/10 bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Describe the project goals and scope..."
            />
            {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          
          <Select 
            label="Status"
            {...register('status')}
            error={errors.status?.message}
            options={[
              { label: 'Planning', value: ProjectStatus.PLANNING },
              { label: 'Active', value: ProjectStatus.ACTIVE },
              { label: 'On Hold', value: ProjectStatus.ON_HOLD },
              { label: 'Completed', value: ProjectStatus.COMPLETED },
              { label: 'Archived', value: ProjectStatus.ARCHIVED },
            ]}
          />

          {/* Members Selection */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-sm font-medium text-slate-200">Project Members</label>
            <div className="max-h-48 overflow-y-auto border border-white/10 rounded-md divide-y divide-slate-100">
              {availableUsers.map((u) => {
                const isSelected = selectedMembers.includes(u._id);
                return (
                  <label key={u._id} className="flex items-center p-3 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      value={u._id}
                      {...register('members')}
                      className="w-4 h-4 text-blue-600 rounded border-white/10 focus:ring-blue-500"
                    />
                    <div className="ml-3 flex items-center gap-3">
                      <Avatar name={u.name} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-white">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
            {errors.members && <p className="text-sm text-red-500 mt-1">{errors.members.message}</p>}
          </div>

          <div className="pt-4 flex gap-3 justify-end border-t border-white/10">
            <Button type="button" variant="ghost" onClick={closeModal}>Cancel</Button>
            <Button 
              type="submit" 
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {editingProject ? 'Save Changes' : 'Create Project'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
