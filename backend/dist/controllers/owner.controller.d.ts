import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
export declare function login(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getCurrentOwner(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getDashboard(_req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getAllBusinesses(_req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getBusinessById(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function createBusiness(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateBusiness(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function toggleBusinessActive(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteBusiness(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=owner.controller.d.ts.map