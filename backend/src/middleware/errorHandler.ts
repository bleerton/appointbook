import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../types/index.js';

export function errorHandler(
  err: Error | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('Error:', err.message);

  const statusCode = 'statusCode' in err ? err.statusCode : 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

export function createError(message: string, statusCode: number): ApiError {
  const error = new Error(message) as ApiError;
  error.statusCode = statusCode;
  return error;
}

export function notFound(message: string = 'Resource not found'): ApiError {
  return createError(message, 404);
}

export function badRequest(message: string = 'Bad request'): ApiError {
  return createError(message, 400);
}

export function unauthorized(message: string = 'Unauthorized'): ApiError {
  return createError(message, 401);
}

export function forbidden(message: string = 'Forbidden'): ApiError {
  return createError(message, 403);
}
