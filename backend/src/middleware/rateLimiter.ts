import rateLimit from 'express-rate-limit';

const isDevelopment = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
const isTest = process.env.NODE_ENV === 'test';

// Skip rate limiting in development and test modes for easier testing
const skipInDevMode = (req: any) => isDevelopment || isTest;

// Rate limiter for authentication endpoints (login, register)
// Production: 5 attempts per 15 minutes per IP
// Development: 100 attempts per 15 minutes per IP (relaxed for testing)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDevelopment ? 100 : 5,
  message: 'Too many login/register attempts, please try again later',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: skipInDevMode,
  keyGenerator: (req) => {
    // Use IP address as the key
    return req.ip || req.socket.remoteAddress || 'unknown';
  },
});

// General API rate limiter
// Production: 100 requests per 15 minutes per IP
// Development: 1000 requests per 15 minutes per IP (very relaxed for testing)
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDevelopment ? 1000 : 100,
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInDevMode,
  keyGenerator: (req) => {
    return req.ip || req.socket.remoteAddress || 'unknown';
  },
});

// Rate limiter for booking endpoint
// Production: 10 bookings per hour per IP
// Development: 100 bookings per hour per IP (relaxed for testing)
export const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: isDevelopment ? 100 : 10,
  message: 'Too many booking attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInDevMode,
  keyGenerator: (req) => {
    return req.ip || req.socket.remoteAddress || 'unknown';
  },
});
