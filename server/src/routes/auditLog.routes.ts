import { Router } from 'express';
import { auditLogController } from '../controllers/auditLog.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validate } from '../middlewares/validate';
import { UserRole } from '../config/constants';
import { paginationSchema } from '../validators/common.validator';

const router = Router();

// All audit routes require authentication and ADMIN or MANAGER role
router.use(authenticate);
router.use(authorize(UserRole.ADMIN, UserRole.MANAGER));

// GET /api/audit-logs
router.get('/', validate(paginationSchema, 'query'), (req, res, next) =>
  auditLogController.list(req, res, next)
);

export default router;
