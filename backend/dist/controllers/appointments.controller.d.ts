import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
export declare function getAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getById(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function create(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function update(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function cancel(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function book(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getClientAppointments(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function cancelByClient(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function rescheduleByClient(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getPending(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function approve(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function reject(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=appointments.controller.d.ts.map