import { z } from 'zod';
import { TASK_STATUS_VALUES, TASK_PRIORITY_VALUES } from '../config/constants';
import { objectIdSchema } from './common.validator';

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(300, 'Title must be at most 300 characters'),
  description: z
    .string()
    .trim()
    .max(5000, 'Description must be at most 5000 characters')
    .optional(),
  status: z
    .enum(TASK_STATUS_VALUES as [string, ...string[]])
    .optional()
    .default('TODO'),
  priority: z
    .enum(TASK_PRIORITY_VALUES as [string, ...string[]])
    .optional()
    .default('MEDIUM'),
  projectId: objectIdSchema,
  assignedTo: objectIdSchema.optional(),
  dueDate: z
    .string()
    .datetime({ message: 'Invalid date format' })
    .optional(),
}).strict();

export const updateTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(300, 'Title must be at most 300 characters')
    .optional(),
  description: z
    .string()
    .trim()
    .max(5000, 'Description must be at most 5000 characters')
    .optional(),
  status: z
    .enum(TASK_STATUS_VALUES as [string, ...string[]])
    .optional(),
  priority: z
    .enum(TASK_PRIORITY_VALUES as [string, ...string[]])
    .optional(),
  assignedTo: objectIdSchema.optional().nullable(),
  dueDate: z
    .string()
    .datetime({ message: 'Invalid date format' })
    .optional()
    .nullable(),
}).strict();

export const updateTaskStatusSchema = z.object({
  status: z.enum(TASK_STATUS_VALUES as [string, ...string[]], {
    errorMap: () => ({ message: `Status must be one of: ${TASK_STATUS_VALUES.join(', ')}` }),
  }),
}).strict();
