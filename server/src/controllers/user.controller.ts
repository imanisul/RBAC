import { Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { AuthenticatedRequest } from '../types';

export class UserController {
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await userService.listUsers(req.query as any);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.getUserById(req.params.id);
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.createUser(req.body, req.user!._id, req);
      res.status(201).json({ success: true, data: user, message: 'User created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.updateUser(req.params.id, req.body, req.user!._id, req);
      res.json({ success: true, data: user, message: 'User updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await userService.deleteUser(req.params.id, req.user!._id, req);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async changeRole(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.changeRole(
        req.params.id,
        req.body.role,
        req.user!._id,
        req
      );
      res.json({ success: true, data: user, message: 'Role updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async changeStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.changeStatus(
        req.params.id,
        req.body.isActive,
        req.user!._id,
        req
      );
      res.json({ success: true, data: user, message: 'Status updated successfully' });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
