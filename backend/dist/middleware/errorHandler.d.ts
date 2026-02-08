import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../types/index.js';
export declare function errorHandler(err: Error | ApiError, _req: Request, res: Response, _next: NextFunction): void;
export declare function createError(message: string, statusCode: number): ApiError;
export declare function notFound(message?: string): ApiError;
export declare function badRequest(message?: string): ApiError;
export declare function unauthorized(message?: string): ApiError;
export declare function forbidden(message?: string): ApiError;
//# sourceMappingURL=errorHandler.d.ts.map