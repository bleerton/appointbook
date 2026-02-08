import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
export declare function getStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getTodaySchedule(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getRecentActivity(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=dashboard.controller.d.ts.map