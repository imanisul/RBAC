import { Response, NextFunction } from 'express';
import { projectService } from '../services/project.service';
import { AuthenticatedRequest } from '../types';

export class ProjectController {
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await projectService.listProjects(req.query as any, req.user!);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.getProjectById(req.params.id, req.user!);
      res.json({ success: true, data: project });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.createProject(req.body, req.user!, req);
      res.status(201).json({
        success: true,
        data: project,
        message: 'Project created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.updateProject(
        req.params.id,
        req.body,
        req.user!,
        req
      );
      res.json({ success: true, data: project, message: 'Project updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await projectService.deleteProject(req.params.id, req.user!, req);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async addMember(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.addMember(
        req.params.id,
        req.body.userId,
        req.user!,
        req
      );
      res.json({ success: true, data: project, message: 'Member added successfully' });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.removeMember(
        req.params.id,
        req.params.userId,
        req.user!,
        req
      );
      res.json({ success: true, data: project, message: 'Member removed successfully' });
    } catch (error) {
      next(error);
    }
  }
}

export const projectController = new ProjectController();
