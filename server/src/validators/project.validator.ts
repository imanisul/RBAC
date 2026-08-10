import { z } from 'zod';
import { PROJECT_STATUS_VALUES } from '../config/constants';
import { objectIdSchema } from './common.validator';

export const createProjectSchema = z.object({
  name: z
    .string({ required_error: 'Project name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(200, 'Name must be at most 200 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be at most 2000 characters')
    .optional()
    .default(''),
  status: z
    .enum(PROJECT_STATUS_VALUES as [string, ...string[]])
    .optional()
    .default('PLANNING'),
  members: z
    .array(objectIdSchema)
    .optional()
    .default([]),
}).strict();

export const updateProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(200, 'Name must be at most 200 characters')
    .optional(),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be at most 2000 characters')
    .optional(),
  status: z
    .enum(PROJECT_STATUS_VALUES as [string, ...string[]])
    .optional(),
}).strict();

export const addMemberSchema = z.object({
  userId: objectIdSchema,
}).strict();
