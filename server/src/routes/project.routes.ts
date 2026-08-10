import { Router } from 'express';
import { projectController } from '../controllers/project.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validate } from '../middlewares/validate';
import { UserRole } from '../config/constants';
import {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
} from '../validators/project.validator';
import { objectIdParamSchema, paginationSchema } from '../validators/common.validator';
import { z } from 'zod';
import { objectIdSchema } from '../validators/common.validator';

const router = Router();

// All project routes require authentication
router.use(authenticate);

// GET /api/projects — All authenticated users (RBAC filtering in service)
router.get('/', validate(paginationSchema, 'query'), (req, res, next) =>
  projectController.list(req, res, next)
);

// GET /api/projects/:id — All authenticated users (RBAC check in service)
router.get('/:id', validate(objectIdParamSchema, 'params'), (req, res, next) =>
  projectController.getById(req, res, next)
);

// POST /api/projects — Admin and Manager only
router.post(
  '/',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(createProjectSchema),
  (req, res, next) => projectController.create(req, res, next)
);

// PATCH /api/projects/:id — Admin and Manager (ownership check in service)
router.patch(
  '/:id',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(objectIdParamSchema, 'params'),
  validate(updateProjectSchema),
  (req, res, next) => projectController.update(req, res, next)
);

// DELETE /api/projects/:id — Admin and Manager (ownership check in service)
router.delete(
  '/:id',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(objectIdParamSchema, 'params'),
  (req, res, next) => projectController.delete(req, res, next)
);

// POST /api/projects/:id/members — Admin and Manager
router.post(
  '/:id/members',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(objectIdParamSchema, 'params'),
  validate(addMemberSchema),
  (req, res, next) => projectController.addMember(req, res, next)
);

// DELETE /api/projects/:id/members/:userId — Admin and Manager
const memberParamSchema = z.object({
  id: objectIdSchema,
  userId: objectIdSchema,
});

router.delete(
  '/:id/members/:userId',
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  validate(memberParamSchema, 'params'),
  (req, res, next) => projectController.removeMember(req, res, next)
);

export default router;
