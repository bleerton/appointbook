import rateLimit from 'express-rate-limit';
import { Request } from 'express';

// Webhook rate limiter: 100 requests per minute per IP
// This prevents DoS attacks on the webhook endpoint
export const webhookRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: 'Too many WhatsApp webhook requests from this IP. Please try again later.',
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skip: (req) => {
    // Only rate limit webhook endpoint
    return !req.path.includes('/webhook');
  },
  handler: (req, res) => {
    console.warn(`WhatsApp webhook rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: 'Too many requests',
      message: 'WhatsApp webhook rate limit exceeded',
    });
  },
});

// Stricter limiter for configuration endpoints
// 10 requests per minute per user (authenticated)
export const configRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: 'Too many configuration requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    // Rate limit by user ID if authenticated
    return ((req as any).user?.id as string) || (req.ip as string);
  },
  handler: (req, res) => {
    console.warn(`WhatsApp config rate limit exceeded for user/IP: ${req.ip}`);
    res.status(429).json({
      error: 'Too many requests',
      message: 'Configuration rate limit exceeded',
    });
  },
});
