"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireOwner = requireOwner;
/**
 * Middleware to verify OWNER role for owner-only routes.
 * Used for platform administration endpoints.
 */
function requireOwner(req, res, next) {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized: Not authenticated' });
        return;
    }
    if (!req.user.isOwner) {
        res.status(403).json({ error: 'Forbidden: Owner access required' });
        return;
    }
    next();
}
//# sourceMappingURL=owner.middleware.js.map