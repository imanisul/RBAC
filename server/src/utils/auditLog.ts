import { AuditLog } from '../models';
import { AuditAction } from '../config/constants';
import { Request } from 'express';

interface AuditLogEntry {
  userId?: string;
  action: AuditAction;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  req?: Request;
}

/**
 * Create an audit log entry asynchronously.
 * Failures are logged but never throw — audit logging should not break user operations.
 */
export const createAuditLog = async (entry: AuditLogEntry): Promise<void> => {
  try {
    await AuditLog.create({
      userId: entry.userId,
      action: entry.action,
      resource: entry.resource,
      resourceId: entry.resourceId,
      metadata: entry.metadata,
      ipAddress: entry.req?.ip || entry.req?.socket?.remoteAddress,
      userAgent: entry.req?.get('user-agent'),
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
};
