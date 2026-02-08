"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = require("express");
const prisma_js_1 = require("../lib/prisma.js");
const authController = __importStar(require("../controllers/auth.controller.js"));
const auth_js_1 = require("../middleware/auth.js");
const validate_js_1 = require("../middleware/validate.js");
const rateLimiter_js_1 = require("../middleware/rateLimiter.js");
const csrf_js_1 = require("../middleware/csrf.js");
const jwt_js_1 = require("../utils/jwt.js");
const jwt_js_2 = require("../utils/jwt.js");
const date_fns_1 = require("date-fns");
const router = (0, express_1.Router)();
exports.authRoutes = router;
// CSRF token endpoint - NO CSRF protection needed for this endpoint
// (you can't need a CSRF token to get a CSRF token)
router.get('/csrf', csrf_js_1.csrfProtection, (req, res) => {
    res.json({ csrfToken: req.csrfToken() });
});
// Login and register with CSRF protection
router.post('/login', rateLimiter_js_1.authLimiter, csrf_js_1.csrfProtection, (0, validate_js_1.validate)(validate_js_1.loginSchema), authController.login);
router.post('/register', rateLimiter_js_1.authLimiter, csrf_js_1.csrfProtection, (0, validate_js_1.validate)(validate_js_1.registerSchema), authController.register);
router.get('/me', auth_js_1.authenticate, authController.me);
// Refresh token endpoint - uses refresh token, no CSRF needed (uses different auth)
router.post('/refresh', csrf_js_1.csrfProtection, async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (!refreshToken) {
            res.status(401).json({ error: 'Refresh token not provided' });
            return;
        }
        // Find the refresh token in database
        const storedToken = await prisma_js_1.prisma.refreshToken.findUnique({
            where: { token: refreshToken },
        });
        if (!storedToken || new Date() > storedToken.expiresAt) {
            res.status(401).json({ error: 'Invalid or expired refresh token' });
            return;
        }
        // Generate new access token
        let payload;
        if (storedToken.userId) {
            const user = await prisma_js_1.prisma.user.findUnique({
                where: { id: storedToken.userId },
                include: { business: { select: { id: true, name: true, slug: true } } },
            });
            if (!user) {
                res.status(401).json({ error: 'User not found' });
                return;
            }
            payload = {
                userId: user.id,
                email: user.email,
                role: user.role,
                businessId: user.businessId,
                isOwner: false,
            };
        }
        else if (storedToken.ownerId) {
            const owner = await prisma_js_1.prisma.owner.findUnique({
                where: { id: storedToken.ownerId },
            });
            if (!owner) {
                res.status(401).json({ error: 'Owner not found' });
                return;
            }
            payload = {
                userId: owner.id,
                email: owner.email,
                role: 'OWNER',
                isOwner: true,
            };
        }
        else {
            res.status(401).json({ error: 'Invalid refresh token' });
            return;
        }
        const newAccessToken = (0, jwt_js_2.generateToken)(payload);
        // Generate new refresh token (rotate)
        const newRefreshToken = require('crypto').randomBytes(32).toString('hex');
        await prisma_js_1.prisma.refreshToken.delete({ where: { id: storedToken.id } });
        await prisma_js_1.prisma.refreshToken.create({
            data: {
                token: newRefreshToken,
                expiresAt: (0, date_fns_1.addDays)(new Date(), 7),
                userId: storedToken.userId,
                ownerId: storedToken.ownerId,
            },
        });
        // Set new cookies
        res.cookie('token', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, // 15 minutes
        });
        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        res.json({ success: true });
    }
    catch (error) {
        next(error);
    }
});
// Logout endpoint - clears the authentication cookies
router.post('/logout', csrf_js_1.csrfProtection, async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        // Delete refresh token from database if it exists
        if (refreshToken) {
            await prisma_js_1.prisma.refreshToken.delete({
                where: { token: refreshToken },
            }).catch(() => {
                // Token might not exist, that's ok
            });
        }
        // Log logout if user is authenticated
        if (req.cookies?.token) {
            try {
                const payload = (0, jwt_js_1.verifyToken)(req.cookies.token);
                const { logAuthEvent } = await import('../services/audit.service.js');
                const userId = payload.isOwner ? undefined : payload.userId;
                const ownerId = payload.isOwner ? payload.userId : undefined;
                await logAuthEvent(req, 'LOGOUT', userId, ownerId);
            }
            catch {
                // Token validation failed, continue with logout
            }
        }
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });
        res.json({ success: true });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=auth.routes.js.map