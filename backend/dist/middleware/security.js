"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enforceHttps = enforceHttps;
/**
 * Enforce HTTPS in production
 * Redirects HTTP requests to HTTPS
 */
function enforceHttps(req, res, next) {
    // Only enforce in production
    if (process.env.NODE_ENV === 'production') {
        // Check if request came through HTTPS or through a trusted proxy (e.g., Heroku, AWS)
        if (req.headers['x-forwarded-proto'] &&
            req.headers['x-forwarded-proto'] !== 'https') {
            res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
            return;
        }
        if (req.protocol !== 'https' && !req.headers['x-forwarded-proto']) {
            res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
            return;
        }
    }
    next();
}
//# sourceMappingURL=security.js.map