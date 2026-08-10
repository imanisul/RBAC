import { Response, NextFunction } from 'express';
import { auditLogService } from '../services/auditLog.service';
import { AuthenticatedRequest } from '../types';

export class AuditLogController {
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await auditLogService.listAuditLogs(req.query as any, req.user!);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }
}

export const auditLogController = new AuditLogController();
