import csrf from 'csurf';
import { Request, Response, NextFunction } from 'express';

let csrfProtection: (req: Request, res: Response, next: NextFunction) => void;

// Only enable CSRF in production; in development it's optional for easier testing
if (process.env.NODE_ENV === 'production') {
  const csrfMiddleware = csrf({
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    },
  });
  csrfProtection = csrfMiddleware;
} else {
  // In development, create a mock CSRF middleware that allows requests
  // This makes testing easier while keeping CSRF infrastructure in place
  csrfProtection = (req: Request, _res: Response, next: NextFunction) => {
    // Generate a mock CSRF token for development
    (req as any).csrfToken = () => 'dev-csrf-token-' + Math.random().toString(36).substr(2, 9);
    next();
  };
}

export { csrfProtection };
