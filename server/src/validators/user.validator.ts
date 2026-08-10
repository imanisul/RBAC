import { z } from 'zod';
import { ROLE_VALUES } from '../config/constants';

export const createUserSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .email('Please provide a valid email')
    .toLowerCase()
    .trim(),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain uppercase, lowercase, number, and special character'
    ),
  role: z.enum(ROLE_VALUES as [string, ...string[]], {
    errorMap: () => ({ message: `Role must be one of: ${ROLE_VALUES.join(', ')}` }),
  }),
}).strict(); // Reject unexpected fields

export const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .optional(),
  email: z
    .string()
    .email('Please provide a valid email')
    .toLowerCase()
    .trim()
    .optional(),
}).strict();

export const changeRoleSchema = z.object({
  role: z.enum(ROLE_VALUES as [string, ...string[]], {
    errorMap: () => ({ message: `Role must be one of: ${ROLE_VALUES.join(', ')}` }),
  }),
}).strict();

export const changeStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive is required' }),
}).strict();
