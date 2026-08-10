import { Response, NextFunction } from 'express';
import { taskService } from '../services/task.service';
import { AuthenticatedRequest } from '../types';

export class TaskController {
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await taskService.listTasks(req.query as any, req.user!);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.getTaskById(req.params.id, req.user!);
      res.json({ success: true, data: task });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.createTask(req.body, req.user!, req);
      res.status(201).json({
        success: true,
        data: task,
        message: 'Task created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.updateTask(req.params.id, req.body, req.user!, req);
      res.json({ success: true, data: task, message: 'Task updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await taskService.deleteTask(req.params.id, req.user!, req);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.updateTaskStatus(
        req.params.id,
        req.body.status,
        req.user!,
        req
      );
      res.json({ success: true, data: task, message: 'Task status updated successfully' });
    } catch (error) {
      next(error);
    }
  }
}

export const taskController = new TaskController();
