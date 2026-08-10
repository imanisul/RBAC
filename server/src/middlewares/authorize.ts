import { Response, NextFunction } from 'express';
import { UserRole } from '../config/constants';
import { AppError } from './errorHandler';
import { AuthenticatedRequest } from '../types';

/**
 * Authorization middleware factory.
 * Returns middleware that checks if the authenticated user's role
 * is in the allowed roles list.
 *
 * Usage: authorize(UserRole.ADMIN, UserRole.MANAGER)
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }

    next();
  };
};
