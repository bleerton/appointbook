"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireTenant = requireTenant;
exports.getBusinessId = getBusinessId;
/**
 * Middleware to ensure tenant context is available for all business operations.
 * Extracts businessId from JWT payload and attaches it to the request.
 * Blocks access if no businessId is present (except for owner users).
 */
function requireTenant(req, res, next) {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized: Not authenticated' });
        return;
    }
    // Owner users don't need tenant context
    if (req.user.isOwner) {
        next();
        return;
    }
    if (!req.user.businessId) {
        res.status(403).json({ error: 'Forbidden: No business context' });
        return;
    }
    next();
}
/**
 * Extracts business ID from request for data scoping.
 * Used by services to filter data by tenant.
 */
function getBusinessId(req) {
    if (!req.user?.businessId) {
        throw new Error('No business context available');
    }
    return req.user.businessId;
}
//# sourceMappingURL=tenant.middleware.js.map