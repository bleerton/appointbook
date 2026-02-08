import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: 'Validation failed',
          details: error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}

// Password validation: min 8 chars, uppercase, lowercase, number, special char
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
    'Password must contain at least one special character'
  );

// Email validation with sanitization
const emailSchema = z
  .string()
  .email('Invalid email')
  .toLowerCase()
  .trim();

// Phone validation (E.164 format)
const phoneSchema = z
  .string()
  .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format');

// Name sanitization (trim, no special chars that could cause XSS)
const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(100, 'Name must be less than 100 characters')
  .trim()
  .regex(/^[a-zA-Z\s\-'.]*$/, 'Name contains invalid characters');

// Common validation schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string(),
});

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: nameSchema,
});

export const appointmentSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  serviceId: z.string().min(1, 'Service ID is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:mm'),
  notes: z.string().optional(),
});

export const bookingSchema = z.object({
  businessId: z.string().min(1, 'Business ID is required'),
  phone: phoneSchema,
  name: nameSchema,
  email: emailSchema.optional().or(z.literal('')),
  serviceId: z.string().min(1, 'Service ID is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:mm'),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
});

export const clientSchema = z.object({
  phone: phoneSchema,
  name: nameSchema,
  email: emailSchema.optional(),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
});

export const serviceSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  duration: z.number().min(15, 'Duration must be at least 15 minutes'),
  price: z.number().min(0, 'Price must be non-negative'),
  color: z.string().optional(),
  active: z.boolean().optional(),
});

// User schemas
export const createUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: nameSchema,
  role: z.enum(['ADMIN', 'RECEPTIONIST', 'PROFESSIONAL']),
  phone: z.string().optional(),
});

export const updateUserSchema = z.object({
  email: emailSchema.optional(),
  name: nameSchema.optional(),
  role: z.enum(['ADMIN', 'RECEPTIONIST', 'PROFESSIONAL']).optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

// Settings schema
export const settingsSchema = z.object({
  businessName: z.string().min(1).optional(),
  workStart: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format').optional(),
  workEnd: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format').optional(),
  lunchStart: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format').optional(),
  lunchEnd: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format').optional(),
  slotDuration: z.number().min(5).max(120).optional(),
  bufferTime: z.number().min(0).max(60).optional(),
});

// Work Period schemas
export const workPeriodSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format'),
  isActive: z.boolean().optional(),
});

export const updateWorkPeriodSchema = z.object({
  dayOfWeek: z.number().min(0).max(6).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format').optional(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format').optional(),
  isActive: z.boolean().optional(),
});

const periodSchema = z.object({
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm format'),
});

export const dayScheduleSchema = z.object({
  periods: z.array(periodSchema),
});

export const weekScheduleSchema = z.object({
  schedule: z.record(z.string(), z.array(periodSchema)),
});
