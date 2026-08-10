import { FilterQuery } from 'mongoose';
import { Project, IProjectDocument } from '../models';
import { createAuditLog } from '../utils/auditLog';
import { paginate } from '../utils/pagination';
import { AuditAction, UserRole } from '../config/constants';
import { AppError } from '../middlewares/errorHandler';
import { PaginationQuery, IUserPublic } from '../types';
import { Request } from 'express';

export class ProjectService {
  /**
   * List projects with RBAC filtering.
   * Admin: all projects
   * Manager: projects they created or are a member of
   * Employee: projects they are a member of
   */
  async listProjects(
    query: PaginationQuery & { status?: string },
    user: IUserPublic
  ) {
    const filter: FilterQuery<IProjectDocument> = {};

    // RBAC filtering
    if (user.role === UserRole.ADMIN) {
      // Admin sees all
    } else if (user.role === UserRole.MANAGER) {
      filter.$or = [
        { createdBy: user._id },
        { members: user._id },
      ];
    } else {
      // Employee: only assigned projects
      filter.members = user._id;
    }

    // Search
    if (query.search) {
      const searchFilter = {
        $or: [
          { name: { $regex: query.search, $options: 'i' } },
          { description: { $regex: query.search, $options: 'i' } },
        ],
      };
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, searchFilter];
        delete filter.$or;
      } else {
        Object.assign(filter, searchFilter);
      }
    }

    // Status filter
    if (query.status) {
      filter.status = query.status;
    }

    return paginate(Project, filter, query, {
      populate: ['createdBy', 'members'],
      select: '-__v',
    });
  }

  /**
   * Get project by ID with RBAC check.
   */
  async getProjectById(projectId: string, user: IUserPublic) {
    const project = await Project.findById(projectId)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    // RBAC: Check access
    if (user.role !== UserRole.ADMIN) {
      const isCreator = project.createdBy._id.toString() === user._id;
      const isMember = project.members.some(
        (m: any) => m._id.toString() === user._id
      );

      if (!isCreator && !isMember) {
        throw new AppError('You do not have access to this project', 403);
      }
    }

    return project.toJSON();
  }

  /**
   * Create a new project. Admin and Manager only.
   */
  async createProject(
    data: { name: string; description?: string; status?: string; members?: string[] },
    user: IUserPublic,
    req: Request
  ) {
    const members = data.members || [];
    // Always include the creator as a member
    if (!members.includes(user._id)) {
      members.push(user._id);
    }

    const project = await Project.create({
      name: data.name,
      description: data.description || '',
      status: data.status || 'PLANNING',
      createdBy: user._id,
      members,
    });

    await createAuditLog({
      userId: user._id,
      action: AuditAction.PROJECT_CREATED,
      resource: 'project',
      resourceId: project._id.toString(),
      metadata: { name: data.name },
      req,
    });

    return project.toJSON();
  }

  /**
   * Update a project.
   * Admin: any project
   * Manager: only projects they created
   */
  async updateProject(
    projectId: string,
    data: { name?: string; description?: string; status?: string },
    user: IUserPublic,
    req: Request
  ) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    // RBAC: Manager can only update own projects
    if (user.role !== UserRole.ADMIN && project.createdBy.toString() !== user._id) {
      throw new AppError('You can only update projects you created', 403);
    }

    if (data.name) project.name = data.name;
    if (data.description !== undefined) project.description = data.description;
    if (data.status) project.status = data.status as any;

    await project.save();

    await createAuditLog({
      userId: user._id,
      action: AuditAction.PROJECT_UPDATED,
      resource: 'project',
      resourceId: projectId,
      metadata: data,
      req,
    });

    return project.toJSON();
  }

  /**
   * Delete a project.
   * Admin: any project
   * Manager: only projects they created
   */
  async deleteProject(projectId: string, user: IUserPublic, req: Request) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (user.role !== UserRole.ADMIN && project.createdBy.toString() !== user._id) {
      throw new AppError('You can only delete projects you created', 403);
    }

    await Project.findByIdAndDelete(projectId);

    // Also delete related tasks
    const { Task } = await import('../models');
    await Task.deleteMany({ projectId });

    await createAuditLog({
      userId: user._id,
      action: AuditAction.PROJECT_DELETED,
      resource: 'project',
      resourceId: projectId,
      metadata: { name: project.name },
      req,
    });

    return { message: 'Project deleted successfully' };
  }

  /**
   * Add a member to a project.
   */
  async addMember(projectId: string, memberId: string, user: IUserPublic, req: Request) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (user.role !== UserRole.ADMIN && project.createdBy.toString() !== user._id) {
      throw new AppError('You can only manage members of projects you created', 403);
    }

    // Check if user exists
    const { User } = await import('../models');
    const memberUser = await User.findById(memberId);
    if (!memberUser) {
      throw new AppError('User not found', 404);
    }

    // Check if already a member
    if (project.members.some((m) => m.toString() === memberId)) {
      throw new AppError('User is already a member of this project', 409);
    }

    project.members.push(memberUser._id);
    await project.save();

    await createAuditLog({
      userId: user._id,
      action: AuditAction.MEMBER_ADDED,
      resource: 'project',
      resourceId: projectId,
      metadata: { memberId, memberName: memberUser.name },
      req,
    });

    return project.toJSON();
  }

  /**
   * Remove a member from a project.
   */
  async removeMember(projectId: string, memberId: string, user: IUserPublic, req: Request) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (user.role !== UserRole.ADMIN && project.createdBy.toString() !== user._id) {
      throw new AppError('You can only manage members of projects you created', 403);
    }

    // Cannot remove the creator
    if (project.createdBy.toString() === memberId) {
      throw new AppError('Cannot remove the project creator', 400);
    }

    const memberIndex = project.members.findIndex((m) => m.toString() === memberId);
    if (memberIndex === -1) {
      throw new AppError('User is not a member of this project', 404);
    }

    project.members.splice(memberIndex, 1);
    await project.save();

    await createAuditLog({
      userId: user._id,
      action: AuditAction.MEMBER_REMOVED,
      resource: 'project',
      resourceId: projectId,
      metadata: { memberId },
      req,
    });

    return project.toJSON();
  }
}

export const projectService = new ProjectService();
