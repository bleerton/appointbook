import { Request, Response, NextFunction } from 'express';

/**
 * Enforce HTTPS in production
 * Redirects HTTP requests to HTTPS
 */
export function enforceHttps(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Only enforce in production
  if (process.env.NODE_ENV === 'production') {
    // Check if request came through HTTPS or through a trusted proxy (e.g., Heroku, AWS)
    if (
      req.headers['x-forwarded-proto'] &&
      req.headers['x-forwarded-proto'] !== 'https'
    ) {
      res.redirect(
        301,
        `https://${req.headers.host}${req.originalUrl}`
      );
      return;
    }

    if (req.protocol !== 'https' && !req.headers['x-forwarded-proto']) {
      res.redirect(
        301,
        `https://${req.headers.host}${req.originalUrl}`
      );
      return;
    }
  }

  next();
}
