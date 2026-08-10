import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validate } from '../middlewares/validate';
import { UserRole } from '../config/constants';
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '../validators/task.validator';
import { objectIdParamSchema, paginationSchema } from '../validators/common.validator';

const router = Router();

// All task routes require authentication
router.use(authenticate);

// GET /api/tasks — All authenticated users (RBAC filtering in service)
router.get('/', validate(paginationSchema, 'query'), (req, res, next) =>
  taskController.list(req, res, next)
);

// GET /api/tasks/:id — All authenticated users (RBAC check in service)
router.get('/:id', validate(objectIdParamSchema, 'params'), (req, res, next) =>
  taskController.getById(req, res, next)
);

// POST /api/tasks — Admin and Manager only
router.post(
  '/',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(createTaskSchema),
  (req, res, next) => taskController.create(req, res, next)
);

// PATCH /api/tasks/:id — Admin and Manager only (full update)
router.patch(
  '/:id',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(objectIdParamSchema, 'params'),
  validate(updateTaskSchema),
  (req, res, next) => taskController.update(req, res, next)
);

// DELETE /api/tasks/:id — Admin and Manager only
router.delete(
  '/:id',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(objectIdParamSchema, 'params'),
  (req, res, next) => taskController.delete(req, res, next)
);

// PATCH /api/tasks/:id/status — All roles (IDOR check in service)
router.patch(
  '/:id/status',
  validate(objectIdParamSchema, 'params'),
  validate(updateTaskStatusSchema),
  (req, res, next) => taskController.updateStatus(req, res, next)
);

export default router;
