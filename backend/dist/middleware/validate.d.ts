import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
export declare function validate(schema: ZodSchema): (req: Request, res: Response, next: NextFunction) => void;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    password: string;
}, {
    name: string;
    email: string;
    password: string;
}>;
export declare const appointmentSchema: z.ZodObject<{
    clientId: z.ZodString;
    serviceId: z.ZodString;
    date: z.ZodString;
    startTime: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    clientId: string;
    serviceId: string;
    date: string;
    startTime: string;
    notes?: string | undefined;
}, {
    clientId: string;
    serviceId: string;
    date: string;
    startTime: string;
    notes?: string | undefined;
}>;
export declare const bookingSchema: z.ZodObject<{
    businessId: z.ZodString;
    phone: z.ZodString;
    name: z.ZodString;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    serviceId: z.ZodString;
    date: z.ZodString;
    startTime: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    phone: string;
    businessId: string;
    serviceId: string;
    date: string;
    startTime: string;
    email?: string | undefined;
    notes?: string | undefined;
}, {
    name: string;
    phone: string;
    businessId: string;
    serviceId: string;
    date: string;
    startTime: string;
    email?: string | undefined;
    notes?: string | undefined;
}>;
export declare const clientSchema: z.ZodObject<{
    phone: z.ZodString;
    name: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    phone: string;
    email?: string | undefined;
    notes?: string | undefined;
}, {
    name: string;
    phone: string;
    email?: string | undefined;
    notes?: string | undefined;
}>;
export declare const serviceSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    duration: z.ZodNumber;
    price: z.ZodNumber;
    color: z.ZodOptional<z.ZodString>;
    active: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    duration: number;
    price: number;
    description?: string | undefined;
    color?: string | undefined;
    active?: boolean | undefined;
}, {
    name: string;
    duration: number;
    price: number;
    description?: string | undefined;
    color?: string | undefined;
    active?: boolean | undefined;
}>;
//# sourceMappingURL=validate.d.ts.map