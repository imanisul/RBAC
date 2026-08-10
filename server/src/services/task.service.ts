import { FilterQuery } from 'mongoose';
import { Task, ITaskDocument, Project } from '../models';
import { createAuditLog } from '../utils/auditLog';
import { paginate } from '../utils/pagination';
import { AuditAction, UserRole } from '../config/constants';
import { AppError } from '../middlewares/errorHandler';
import { PaginationQuery, IUserPublic } from '../types';
import { Request } from 'express';

export class TaskService {
  /**
   * Verify a user has access to a project.
   */
  private async verifyProjectAccess(projectId: string, user: IUserPublic) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (user.role === UserRole.ADMIN) return project;

    const isCreator = project.createdBy.toString() === user._id;
    const isMember = project.members.some((m) => m.toString() === user._id);

    if (!isCreator && !isMember) {
      throw new AppError('You do not have access to this project', 403);
    }

    return project;
  }

  /**
   * List tasks with RBAC filtering.
   * Admin: all tasks
   * Manager: tasks in their projects
   * Employee: only tasks assigned to them
   */
  async listTasks(
    query: PaginationQuery & {
      status?: string;
      priority?: string;
      projectId?: string;
      assignedTo?: string;
    },
    user: IUserPublic
  ) {
    const filter: FilterQuery<ITaskDocument> = {};

    // RBAC filtering
    if (user.role === UserRole.ADMIN) {
      // Admin sees all
    } else if (user.role === UserRole.MANAGER) {
      // Manager sees tasks in projects they created or are a member of
      const projects = await Project.find({
        $or: [{ createdBy: user._id }, { members: user._id }],
      }).select('_id');
      filter.projectId = { $in: projects.map((p) => p._id) };
    } else {
      // Employee: only assigned tasks
      filter.assignedTo = user._id;
    }

    // Additional filters
    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;
    if (query.projectId) {
      // Verify project access before filtering
      if (user.role !== UserRole.ADMIN) {
        await this.verifyProjectAccess(query.projectId, user);
      }
      filter.projectId = query.projectId;
    }
    if (query.assignedTo) filter.assignedTo = query.assignedTo;

    // Search
    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { description: { $regex: query.search, $options: 'i' } },
      ];
    }

    return paginate(Task, filter, query, {
      populate: ['assignedTo', 'createdBy', 'projectId'],
    });
  }

  /**
   * Get task by ID with RBAC check (IDOR protection).
   */
  async getTaskById(taskId: string, user: IUserPublic) {
    const task = await Task.findById(taskId)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role')
      .populate('projectId', 'name status');

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    // IDOR protection: verify the user can access this task
    if (user.role !== UserRole.ADMIN) {
      const project = await Project.findById(task.projectId);
      if (!project) {
        throw new AppError('Associated project not found', 404);
      }

      const isProjectCreator = project.createdBy.toString() === user._id;
      const isProjectMember = project.members.some((m) => m.toString() === user._id);
      const isAssignee = task.assignedTo?.toString() === user._id;

      if (user.role === UserRole.EMPLOYEE && !isAssignee) {
        throw new AppError('You do not have access to this task', 403);
      }

      if (user.role === UserRole.MANAGER && !isProjectCreator && !isProjectMember) {
        throw new AppError('You do not have access to this task', 403);
      }
    }

    return task.toJSON();
  }

  /**
   * Create a task. Admin and Manager only.
   */
  async createTask(
    data: {
      title: string;
      description?: string;
      status?: string;
      priority?: string;
      projectId: string;
      assignedTo?: string;
      dueDate?: string;
    },
    user: IUserPublic,
    req: Request
  ) {
    // Verify project access
    await this.verifyProjectAccess(data.projectId, user);

    const task = await Task.create({
      title: data.title,
      description: data.description,
      status: data.status || 'TODO',
      priority: data.priority || 'MEDIUM',
      projectId: data.projectId,
      assignedTo: data.assignedTo,
      createdBy: user._id,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    });

    await createAuditLog({
      userId: user._id,
      action: AuditAction.TASK_CREATED,
      resource: 'task',
      resourceId: task._id.toString(),
      metadata: { title: data.title, projectId: data.projectId },
      req,
    });

    return task.toJSON();
  }

  /**
   * Update a task.
   * Admin/Manager: can update all fields
   * Employee: can only update status of their assigned tasks (use updateTaskStatus)
   */
  async updateTask(
    taskId: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      assignedTo?: string | null;
      dueDate?: string | null;
    },
    user: IUserPublic,
    req: Request
  ) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    // RBAC: Check project access
    const project = await Project.findById(task.projectId);
    if (!project) {
      throw new AppError('Associated project not found', 404);
    }

    if (user.role === UserRole.EMPLOYEE) {
      throw new AppError('You do not have permission to update this task', 403);
    }

    if (user.role === UserRole.MANAGER) {
      const isProjectCreator = project.createdBy.toString() === user._id;
      const isProjectMember = project.members.some((m) => m.toString() === user._id);
      if (!isProjectCreator && !isProjectMember) {
        throw new AppError('You do not have access to this task', 403);
      }
    }

    // Apply updates
    if (data.title) task.title = data.title;
    if (data.description !== undefined) task.description = data.description;
    if (data.status) task.status = data.status as any;
    if (data.priority) task.priority = data.priority as any;
    if (data.assignedTo !== undefined) task.assignedTo = data.assignedTo as any;
    if (data.dueDate !== undefined) {
      task.dueDate = data.dueDate ? new Date(data.dueDate) : undefined;
    }

    await task.save();

    await createAuditLog({
      userId: user._id,
      action: AuditAction.TASK_UPDATED,
      resource: 'task',
      resourceId: taskId,
      metadata: data,
      req,
    });

    return task.toJSON();
  }

  /**
   * Update task status only.
   * Employees can only update status of tasks assigned to them (IDOR protection).
   */
  async updateTaskStatus(
    taskId: string,
    status: string,
    user: IUserPublic,
    req: Request
  ) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    // IDOR protection for employees
    if (user.role === UserRole.EMPLOYEE) {
      if (!task.assignedTo || task.assignedTo.toString() !== user._id) {
        throw new AppError('You can only update tasks assigned to you', 403);
      }
    } else if (user.role === UserRole.MANAGER) {
      // Manager must have project access
      const project = await Project.findById(task.projectId);
      if (!project) {
        throw new AppError('Associated project not found', 404);
      }
      const isProjectCreator = project.createdBy.toString() === user._id;
      const isProjectMember = project.members.some((m) => m.toString() === user._id);
      if (!isProjectCreator && !isProjectMember) {
        throw new AppError('You do not have access to this task', 403);
      }
    }

    const oldStatus = task.status;
    task.status = status as any;
    await task.save();

    await createAuditLog({
      userId: user._id,
      action: AuditAction.TASK_STATUS_CHANGED,
      resource: 'task',
      resourceId: taskId,
      metadata: { oldStatus, newStatus: status },
      req,
    });

    return task.toJSON();
  }

  /**
   * Delete a task. Admin or project creator/manager only.
   */
  async deleteTask(taskId: string, user: IUserPublic, req: Request) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (user.role !== UserRole.ADMIN) {
      const project = await Project.findById(task.projectId);
      if (!project) {
        throw new AppError('Associated project not found', 404);
      }

      if (user.role === UserRole.EMPLOYEE) {
        throw new AppError('You do not have permission to delete tasks', 403);
      }

      // Manager can only delete tasks in their own projects
      if (user.role === UserRole.MANAGER && project.createdBy.toString() !== user._id) {
        throw new AppError('You can only delete tasks in projects you created', 403);
      }
    }

    await Task.findByIdAndDelete(taskId);

    await createAuditLog({
      userId: user._id,
      action: AuditAction.TASK_DELETED,
      resource: 'task',
      resourceId: taskId,
      metadata: { title: task.title },
      req,
    });

    return { message: 'Task deleted successfully' };
  }
}

export const taskService = new TaskService();
