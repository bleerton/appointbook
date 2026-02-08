import type { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
export declare function getAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getByDay(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function create(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function update(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function remove(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function setDaySchedule(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function setWeekSchedule(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function initializeDefault(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=workPeriod.controller.d.ts.map