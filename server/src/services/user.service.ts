import { FilterQuery } from 'mongoose';
import { User, IUserDocument } from '../models';
import { hashPassword } from '../utils/password';
import { createAuditLog } from '../utils/auditLog';
import { paginate } from '../utils/pagination';
import { AuditAction, UserRole } from '../config/constants';
import { AppError } from '../middlewares/errorHandler';
import { PaginationQuery } from '../types';
import { Request } from 'express';

export class UserService {
  /**
   * List users with pagination, search, and filtering.
   * Admin only.
   */
  async listUsers(query: PaginationQuery & { role?: string; isActive?: string }) {
    const filter: FilterQuery<IUserDocument> = {};

    // Search by name or email
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }

    // Filter by role
    if (query.role && Object.values(UserRole).includes(query.role as UserRole)) {
      filter.role = query.role;
    }

    // Filter by active status
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true';
    }

    return paginate(User, filter, query);
  }

  /**
   * Get a single user by ID.
   */
  async getUserById(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user.toJSON();
  }

  /**
   * Create a new user. Admin only.
   */
  async createUser(
    data: { name: string; email: string; password: string; role: string },
    adminId: string,
    req: Request
  ) {
    // Check if email already exists
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      throw new AppError('A user with this email already exists', 409);
    }

    const passwordHash = await hashPassword(data.password);

    const user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role,
    });

    await createAuditLog({
      userId: adminId,
      action: AuditAction.USER_CREATED,
      resource: 'user',
      resourceId: user._id.toString(),
      metadata: { name: data.name, email: data.email, role: data.role },
      req,
    });

    return user.toJSON();
  }

  /**
   * Update a user. Admin only.
   * Only allows name and email updates (no role/password via this endpoint).
   */
  async updateUser(
    userId: string,
    data: { name?: string; email?: string },
    adminId: string,
    req: Request
  ) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check email uniqueness if changing
    if (data.email && data.email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: data.email.toLowerCase() });
      if (existing) {
        throw new AppError('A user with this email already exists', 409);
      }
    }

    if (data.name) user.name = data.name;
    if (data.email) user.email = data.email.toLowerCase();

    await user.save();

    await createAuditLog({
      userId: adminId,
      action: AuditAction.USER_UPDATED,
      resource: 'user',
      resourceId: userId,
      metadata: data,
      req,
    });

    return user.toJSON();
  }

  /**
   * Delete a user. Admin only.
   * Cannot delete yourself.
   */
  async deleteUser(userId: string, adminId: string, req: Request) {
    if (userId === adminId) {
      throw new AppError('You cannot delete your own account', 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    await User.findByIdAndDelete(userId);

    await createAuditLog({
      userId: adminId,
      action: AuditAction.USER_DELETED,
      resource: 'user',
      resourceId: userId,
      metadata: { name: user.name, email: user.email },
      req,
    });

    return { message: 'User deleted successfully' };
  }

  /**
   * Change a user's role. Admin only.
   * Cannot change your own role.
   */
  async changeRole(userId: string, newRole: string, adminId: string, req: Request) {
    if (userId === adminId) {
      throw new AppError('You cannot change your own role', 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const oldRole = user.role;
    user.role = newRole as UserRole;
    await user.save();

    await createAuditLog({
      userId: adminId,
      action: AuditAction.ROLE_CHANGED,
      resource: 'user',
      resourceId: userId,
      metadata: { oldRole, newRole, userName: user.name },
      req,
    });

    return user.toJSON();
  }

  /**
   * Activate/deactivate a user. Admin only.
   * Cannot deactivate yourself.
   */
  async changeStatus(userId: string, isActive: boolean, adminId: string, req: Request) {
    if (userId === adminId) {
      throw new AppError('You cannot change your own status', 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    user.isActive = isActive;
    await user.save();

    await createAuditLog({
      userId: adminId,
      action: AuditAction.STATUS_CHANGED,
      resource: 'user',
      resourceId: userId,
      metadata: { isActive, userName: user.name },
      req,
    });

    return user.toJSON();
  }
}

export const userService = new UserService();
