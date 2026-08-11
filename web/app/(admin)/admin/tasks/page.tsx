'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, CheckSquare, Clock, AlignLeft, Calendar, Flag, Edit2, Trash2, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';

import { taskService } from '@/services/task.service';
import { projectService } from '@/services/project.service';
import { useAuth } from '@/providers/AuthProvider';
import { UserRole, TaskStatus, TaskPriority, Task, Project, ApiError } from '@/types';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';

// Schema for create/edit
const taskSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  description: z.string().optional(),
  status: z.nativeEnum(TaskStatus),
  priority: z.nativeEnum(TaskPriority),
  projectId: z.string().min(1, 'Project is required'),
  assignedTo: z.string().optional().or(z.literal('')),
  dueDate: z.string().optional().or(z.literal('')),
});

type TaskFormValues = z.infer<typeof taskSchema>;

export default function TasksPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  
  // State
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Fetch tasks
  const { data: response, isLoading } = useQuery({
    queryKey: ['tasks', { search, projectId: projectFilter }],
    queryFn: () => taskService.getTasks({ limit: 100, search, projectId: projectFilter }),
  });

  // Fetch projects for dropdown
  const { data: projectsResponse } = useQuery({
    queryKey: ['projects', 'all'],
    queryFn: () => projectService.getProjects({ limit: 100, status: 'ACTIVE' }),
  });

  // Get project members based on selected project in form
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  
  const selectedProject = projectsResponse?.data?.find(p => p._id === selectedProjectId);
  const projectMembers = selectedProject?.members || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: taskService.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created successfully');
      closeModal();
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to create task');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TaskFormValues> }) => taskService.updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task updated successfully');
      closeModal();
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to update task');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) => 
      taskService.updateTaskStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task status updated');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: taskService.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task deleted');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to delete task');
    },
  });

  // Form setup
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: { 
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
    },
  });

  // Watch projectId to update members list
  React.useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === 'projectId') {
        setSelectedProjectId(value.projectId as string);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const openCreateModal = () => {
    setEditingTask(null);
    reset({ 
      title: '', 
      description: '', 
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      projectId: '',
      assignedTo: '',
      dueDate: ''
    });
    setSelectedProjectId('');
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    const projectId = typeof task.projectId === 'string' ? task.projectId : task.projectId._id;
    const assignedTo = task.assignedTo ? (typeof task.assignedTo === 'string' ? task.assignedTo : task.assignedTo._id) : '';
    
    setSelectedProjectId(projectId);
    
    reset({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      projectId,
      assignedTo,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    reset();
  };

  const onSubmit = (data: TaskFormValues) => {
    const payload = { ...data };
    if (!payload.assignedTo) delete payload.assignedTo;
    if (!payload.dueDate) delete payload.dueDate;
    if (!payload.description) delete payload.description;

    if (editingTask) {
      updateMutation.mutate({ id: editingTask._id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const tasks = response?.data || [];
  const projects = projectsResponse?.data || [];
  const canCreate = currentUser?.role === UserRole.ADMIN || currentUser?.role === UserRole.MANAGER;

  // Group tasks by status for Kanban view
  const columns = [
    { id: TaskStatus.TODO, title: 'To Do', color: 'bg-slate-100 border-slate-200 text-slate-800' },
    { id: TaskStatus.IN_PROGRESS, title: 'In Progress', color: 'bg-blue-50 border-blue-200 text-blue-800' },
    { id: TaskStatus.REVIEW, title: 'Review', color: 'bg-violet-50 border-violet-200 text-violet-800' },
    { id: TaskStatus.COMPLETED, title: 'Completed', color: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case TaskPriority.URGENT: return 'text-red-600 bg-red-100';
      case TaskPriority.HIGH: return 'text-orange-600 bg-orange-100';
      case TaskPriority.MEDIUM: return 'text-blue-600 bg-blue-100';
      case TaskPriority.LOW: return 'text-slate-600 bg-slate-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-6rem)]">
      <PageHeader 
        title="Tasks Board"
        description="Manage your tasks and track progress across projects."
        actions={
          canCreate && (
            <Button onClick={openCreateModal}>
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          )
        }
      />

      {/* Filters */}
      <Card className="p-4 flex flex-col sm:flex-row gap-4 shrink-0">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="w-full h-10 pl-9 pr-4 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
        
        <div className="w-full sm:w-64">
          <Select 
            value={projectFilter}
            onChange={(e) => {
              setProjectFilter(e.target.value);
              queryClient.invalidateQueries({ queryKey: ['tasks'] });
            }}
            options={[
              { label: 'All Projects', value: '' },
              ...projects.map(p => ({ label: p.name, value: p._id }))
            ]}
          />
        </div>
      </Card>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 h-full min-w-max">
          {columns.map((column) => {
            const columnTasks = tasks.filter((t) => t.status === column.id);
            
            return (
              <div key={column.id} className="w-80 flex flex-col h-full bg-slate-100/50 rounded-xl border border-slate-200">
                {/* Column Header */}
                <div className={`p-4 border-b rounded-t-xl flex items-center justify-between ${column.color}`}>
                  <h3 className="font-semibold">{column.title}</h3>
                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-white/50">
                    {columnTasks.length}
                  </span>
                </div>
                
                {/* Column Content */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {isLoading ? (
                    [1, 2].map(i => (
                      <div key={i} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                        <div className="skeleton h-4 w-3/4 mb-3" />
                        <div className="skeleton h-3 w-1/2 mb-4" />
                        <div className="flex justify-between">
                          <div className="skeleton h-6 w-16 rounded-full" />
                          <div className="skeleton h-6 w-6 rounded-full" />
                        </div>
                      </div>
                    ))
                  ) : columnTasks.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                      No tasks in this list
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <Card key={task._id} className="cursor-pointer hover:shadow-md transition-shadow border-l-4 group" style={{ borderLeftColor: 'var(--color-blue-500)' }}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${getPriorityColor(task.priority)}`}>
                              {task.priority}
                            </span>
                            
                            {/* Actions Dropdown / Icons */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {(canCreate || (task.createdBy as { _id?: string })._id === currentUser?._id) && (
                                <>
                                  <button onClick={() => openEditModal(task)} className="text-slate-400 hover:text-blue-600">
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button 
                                    onClick={() => {
                                      if (confirm('Delete this task?')) deleteMutation.mutate(task._id);
                                    }} 
                                    className="text-slate-400 hover:text-red-600 ml-1"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          
                          <h4 className="font-medium text-slate-900 text-sm mb-1 leading-snug">
                            {task.title}
                          </h4>
                          
                          {task.description && (
                            <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                              {task.description}
                            </p>
                          )}
                          
                          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                            <div className="flex items-center gap-3">
                              {task.dueDate && (
                                <span className={`flex items-center ${new Date(task.dueDate) < new Date() && task.status !== TaskStatus.COMPLETED ? 'text-red-500 font-medium' : ''}`}>
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {format(new Date(task.dueDate), 'MMM d')}
                                </span>
                              )}
                              
                              <div className="flex items-center" title={(task.projectId as { name?: string }).name}>
                                <Briefcase className="w-3 h-3 mr-1 text-slate-400" />
                                <span className="truncate max-w-[80px]">{(task.projectId as { name?: string }).name}</span>
                              </div>
                            </div>
                            
                            {task.assignedTo ? (
                              <Avatar name={(task.assignedTo as { name?: string }).name || 'User'} size="sm" className="w-6 h-6 text-[10px]" />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center border-dashed" title="Unassigned">
                                <span className="text-[10px] text-slate-400">?</span>
                              </div>
                            )}
                          </div>

                          {/* Quick Status Update - Only visible to assigned user or admin/manager */}
                          {(canCreate || (task.assignedTo as { _id?: string })?._id === currentUser?._id) && (
                            <div className="mt-3 pt-3 border-t border-slate-100">
                              <select 
                                className="w-full text-xs bg-slate-50 border border-slate-200 rounded p-1 text-slate-600 cursor-pointer outline-none focus:ring-1 focus:ring-blue-500"
                                value={task.status}
                                onChange={(e) => updateStatusMutation.mutate({ id: task._id, status: e.target.value as TaskStatus })}
                              >
                                <option value={TaskStatus.TODO}>To Do</option>
                                <option value={TaskStatus.IN_PROGRESS}>In Progress</option>
                                <option value={TaskStatus.REVIEW}>Review</option>
                                <option value={TaskStatus.COMPLETED}>Completed</option>
                              </select>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={closeModal}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input 
            label="Task Title" 
            placeholder="e.g. Design homepage mockup"
            {...register('title')}
            error={errors.title?.message}
          />
          
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              className="flex w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Detailed task description..."
            />
            {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Select 
              label="Project"
              {...register('projectId')}
              error={errors.projectId?.message}
              options={[
                { label: 'Select a project...', value: '' },
                ...projects.map(p => ({ label: p.name, value: p._id }))
              ]}
              disabled={!!editingTask} // Usually don't move tasks between projects in this simple model
            />
            
            <Select 
              label="Assignee"
              {...register('assignedTo')}
              error={errors.assignedTo?.message}
              options={[
                { label: 'Unassigned', value: '' },
                ...projectMembers.map((m: unknown) => {
                  const mObj = typeof m === 'string' ? { _id: m, name: m } : m as { _id: string, name?: string };
                  return { label: mObj.name || mObj._id || 'Unknown', value: mObj._id || '' };
                })
              ]}
              disabled={!selectedProjectId}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Select 
              label="Status"
              {...register('status')}
              error={errors.status?.message}
              options={[
                { label: 'To Do', value: TaskStatus.TODO },
                { label: 'In Progress', value: TaskStatus.IN_PROGRESS },
                { label: 'Review', value: TaskStatus.REVIEW },
                { label: 'Completed', value: TaskStatus.COMPLETED },
              ]}
            />
            
            <Select 
              label="Priority"
              {...register('priority')}
              error={errors.priority?.message}
              options={[
                { label: 'Low', value: TaskPriority.LOW },
                { label: 'Medium', value: TaskPriority.MEDIUM },
                { label: 'High', value: TaskPriority.HIGH },
                { label: 'Urgent', value: TaskPriority.URGENT },
              ]}
            />
            
            <Input 
              label="Due Date" 
              type="date"
              {...register('dueDate')}
              error={errors.dueDate?.message}
            />
          </div>

          <div className="pt-4 flex gap-3 justify-end border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={closeModal}>Cancel</Button>
            <Button 
              type="submit" 
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
