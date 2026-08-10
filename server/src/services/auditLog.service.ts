import { FilterQuery } from 'mongoose';
import { AuditLog, IAuditLogDocument } from '../models';
import { paginate } from '../utils/pagination';
import { PaginationQuery, IUserPublic } from '../types';
import { UserRole, AuditAction } from '../config/constants';

export class AuditLogService {
  /**
   * List audit logs with filtering.
   * Admin: full access
   * Manager: limited to their own activity and project-related activity
   */
  async listAuditLogs(
    query: PaginationQuery & {
      action?: string;
      userId?: string;
      resource?: string;
      startDate?: string;
      endDate?: string;
    },
    user: IUserPublic
  ) {
    const filter: FilterQuery<IAuditLogDocument> = {};

    // RBAC: Manager sees limited logs
    if (user.role === UserRole.MANAGER) {
      filter.$or = [
        { userId: user._id },
        { resource: { $in: ['project', 'task'] } },
      ];
    }

    // Filters
    if (query.action) {
      filter.action = query.action;
    }

    if (query.userId) {
      filter.userId = query.userId;
    }

    if (query.resource) {
      filter.resource = query.resource;
    }

    // Date range
    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) {
        filter.createdAt.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        filter.createdAt.$lte = new Date(query.endDate);
      }
    }

    // Search in metadata
    if (query.search) {
      // Can't easily search in Mixed type, so we filter by action name
      const matchingActions = Object.values(AuditAction).filter((a) =>
        a.toLowerCase().includes(query.search!.toLowerCase())
      );
      if (matchingActions.length > 0) {
        filter.action = { $in: matchingActions };
      }
    }

    return paginate(AuditLog, filter, query, {
      populate: 'userId',
      sort: { createdAt: -1 },
    });
  }
}

export const auditLogService = new AuditLogService();
