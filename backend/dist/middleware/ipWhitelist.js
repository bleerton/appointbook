"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ipWhitelistOwner = ipWhitelistOwner;
const index_js_1 = require("../config/index.js");
/**
 * Middleware to restrict owner endpoints by IP address
 * Only enforced if OWNER_ALLOWED_IPS env variable is set
 */
function ipWhitelistOwner(req, res, next) {
    // Skip if no IP whitelist is configured
    if (index_js_1.config.ownerAllowedIps.length === 0) {
        next();
        return;
    }
    // Extract client IP
    const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.socket.remoteAddress ||
        req.ip ||
        'unknown';
    // Check if IP is in whitelist
    const isAllowed = index_js_1.config.ownerAllowedIps.some((whitelistedIp) => {
        // Support CIDR notation if needed in future
        return clientIp === whitelistedIp;
    });
    if (!isAllowed) {
        res.status(403).json({
            error: 'Forbidden: Your IP address is not whitelisted',
            ip: clientIp,
        });
        return;
    }
    next();
}
//# sourceMappingURL=ipWhitelist.js.map