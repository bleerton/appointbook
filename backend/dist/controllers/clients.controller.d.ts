import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
export declare function getAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getById(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getByPhone(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function create(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function update(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function remove(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=clients.controller.d.ts.map