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
exports.login = login;
exports.register = register;
exports.me = me;
const authService = __importStar(require("../services/auth.service.js"));
const audit_service_js_1 = require("../services/audit.service.js");
async function login(req, res, next) {
    try {
        const result = await authService.login(req.body);
        // Set httpOnly cookies for tokens
        res.cookie('token', result.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, // 15 minutes
        });
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        // Log successful login
        const userId = result.user.isOwner ? undefined : result.user.id;
        const ownerId = result.user.isOwner ? result.user.id : undefined;
        await (0, audit_service_js_1.logAuthEvent)(req, 'LOGIN_SUCCESS', userId, ownerId, {
            email: result.user.email,
        });
        // Return user data without token in body
        res.json({
            user: result.user,
        });
    }
    catch (error) {
        // Log failed login
        try {
            const email = req.body?.email;
            if (email) {
                await (0, audit_service_js_1.logAuthEvent)(req, 'LOGIN_FAILED', undefined, undefined, {
                    email,
                });
            }
        }
        catch {
            // Silently ignore audit logging failures
        }
        next(error);
    }
}
async function register(req, res, next) {
    try {
        const result = await authService.register(req.body);
        // Set httpOnly cookies for tokens
        res.cookie('token', result.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, // 15 minutes
        });
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        // Log registration
        await (0, audit_service_js_1.logAuthEvent)(req, 'REGISTER', result.user.id, undefined, {
            email: result.user.email,
        });
        // Return user data without token in body
        res.status(201).json({
            user: result.user,
        });
    }
    catch (error) {
        next(error);
    }
}
async function me(req, res, next) {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const user = await authService.getUserById(req.user.userId);
        res.json(user);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=auth.controller.js.map