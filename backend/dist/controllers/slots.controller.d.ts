import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
export declare function getAvailable(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function checkAvailability(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=slots.controller.d.ts.map