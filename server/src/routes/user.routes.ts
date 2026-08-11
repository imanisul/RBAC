import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validate } from '../middlewares/validate';
import { UserRole } from '../config/constants';
import {
  createUserSchema,
  updateUserSchema,
  changeRoleSchema,
  changeStatusSchema,
} from '../validators/user.validator';
import { objectIdParamSchema, paginationSchema } from '../validators/common.validator';

const router = Router();

// GET /api/users (Admin and Manager)
router.get('/', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), validate(paginationSchema, 'query'), (req, res, next) =>
  userController.list(req, res, next)
);

// GET /api/users/:id
router.get('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), validate(objectIdParamSchema, 'params'), (req, res, next) =>
  userController.getById(req, res, next)
);

// All subsequent routes require ADMIN role exclusively
router.use(authenticate);
router.use(authorize(UserRole.ADMIN));

// POST /api/users
router.post('/', validate(createUserSchema), (req, res, next) =>
  userController.create(req, res, next)
);

// PATCH /api/users/:id
router.patch(
  '/:id',
  validate(objectIdParamSchema, 'params'),
  validate(updateUserSchema),
  (req, res, next) => userController.update(req, res, next)
);

// DELETE /api/users/:id
router.delete('/:id', validate(objectIdParamSchema, 'params'), (req, res, next) =>
  userController.delete(req, res, next)
);

// PATCH /api/users/:id/role
router.patch(
  '/:id/role',
  validate(objectIdParamSchema, 'params'),
  validate(changeRoleSchema),
  (req, res, next) => userController.changeRole(req, res, next)
);

// PATCH /api/users/:id/status
router.patch(
  '/:id/status',
  validate(objectIdParamSchema, 'params'),
  validate(changeStatusSchema),
  (req, res, next) => userController.changeStatus(req, res, next)
);

export default router;
