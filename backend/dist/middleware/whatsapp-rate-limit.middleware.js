"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.configRateLimiter = exports.webhookRateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
// Webhook rate limiter: 100 requests per minute per IP
// This prevents DoS attacks on the webhook endpoint
exports.webhookRateLimiter = (0, express_rate_limit_1.default)({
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
exports.configRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // 10 requests per minute
    message: 'Too many configuration requests. Please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        // Rate limit by user ID if authenticated
        return req.user?.id || req.ip;
    },
    handler: (req, res) => {
        console.warn(`WhatsApp config rate limit exceeded for user/IP: ${req.ip}`);
        res.status(429).json({
            error: 'Too many requests',
            message: 'Configuration rate limit exceeded',
        });
    },
});
//# sourceMappingURL=whatsapp-rate-limit.middleware.js.map