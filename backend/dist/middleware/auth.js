"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.optionalAuth = optionalAuth;
exports.requireAdmin = requireAdmin;
const jwt_js_1 = require("../utils/jwt.js");
function authenticate(req, res, next) {
    // Try to get token from cookie first (httpOnly cookies)
    let token = req.cookies?.token;
    // Fall back to Authorization header (for API clients)
    if (!token) {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }
    }
    if (!token) {
        res.status(401).json({ error: 'Unauthorized: No token provided' });
        return;
    }
    try {
        const payload = (0, jwt_js_1.verifyToken)(token);
        req.user = payload;
        next();
    }
    catch (error) {
        // Check if token is expired
        if (error.name === 'TokenExpiredError') {
            res.status(401).json({
                error: 'Token expired',
                code: 'token_expired',
            });
        }
        else {
            res.status(401).json({ error: 'Unauthorized: Invalid token' });
        }
    }
}
// Optional auth - extracts user if token present, but doesn't require it
function optionalAuth(req, _res, next) {
    // Try to get token from cookie first
    let token = req.cookies?.token;
    // Fall back to Authorization header
    if (!token) {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }
    }
    if (token) {
        try {
            const payload = (0, jwt_js_1.verifyToken)(token);
            req.user = payload;
        }
        catch (error) {
            // If token is expired, that's ok for optional auth
            // Continue without user
        }
    }
    next();
}
function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Forbidden: Admin access required' });
        return;
    }
    next();
}
//# sourceMappingURL=auth.js.map