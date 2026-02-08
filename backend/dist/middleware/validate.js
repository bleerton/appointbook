"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serviceSchema = exports.clientSchema = exports.bookingSchema = exports.appointmentSchema = exports.registerSchema = exports.loginSchema = void 0;
exports.validate = validate;
const zod_1 = require("zod");
function validate(schema) {
    return (req, res, next) => {
        try {
            schema.parse(req.body);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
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
const passwordSchema = zod_1.z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character');
// Email validation with sanitization
const emailSchema = zod_1.z
    .string()
    .email('Invalid email')
    .toLowerCase()
    .trim();
// Phone validation (E.164 format)
const phoneSchema = zod_1.z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format');
// Name sanitization (trim, no special chars that could cause XSS)
const nameSchema = zod_1.z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .trim()
    .regex(/^[a-zA-Z\s\-'.]*$/, 'Name contains invalid characters');
// Common validation schemas
exports.loginSchema = zod_1.z.object({
    email: emailSchema,
    password: zod_1.z.string(),
});
exports.registerSchema = zod_1.z.object({
    email: emailSchema,
    password: passwordSchema,
    name: nameSchema,
});
exports.appointmentSchema = zod_1.z.object({
    clientId: zod_1.z.string().min(1, 'Client ID is required'),
    serviceId: zod_1.z.string().min(1, 'Service ID is required'),
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    startTime: zod_1.z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:mm'),
    notes: zod_1.z.string().optional(),
});
exports.bookingSchema = zod_1.z.object({
    businessId: zod_1.z.string().min(1, 'Business ID is required'),
    phone: phoneSchema,
    name: nameSchema,
    email: emailSchema.optional().or(zod_1.z.literal('')),
    serviceId: zod_1.z.string().min(1, 'Service ID is required'),
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    startTime: zod_1.z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:mm'),
    notes: zod_1.z.string().max(500, 'Notes must be less than 500 characters').optional(),
});
exports.clientSchema = zod_1.z.object({
    phone: phoneSchema,
    name: nameSchema,
    email: emailSchema.optional(),
    notes: zod_1.z.string().max(500, 'Notes must be less than 500 characters').optional(),
});
exports.serviceSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    description: zod_1.z.string().optional(),
    duration: zod_1.z.number().min(15, 'Duration must be at least 15 minutes'),
    price: zod_1.z.number().min(0, 'Price must be non-negative'),
    color: zod_1.z.string().optional(),
    active: zod_1.z.boolean().optional(),
});
//# sourceMappingURL=validate.js.map