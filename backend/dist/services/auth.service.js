"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.register = register;
exports.getUserById = getUserById;
exports.createBusinessAdmin = createBusinessAdmin;
const password_js_1 = require("../utils/password.js");
const prisma_js_1 = require("../lib/prisma.js");
const jwt_js_1 = require("../utils/jwt.js");
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const date_fns_1 = require("date-fns");
/**
 * Generate a refresh token and store it in the database
 */
async function generateRefreshToken(userId, ownerId) {
    const refreshToken = require('crypto').randomBytes(32).toString('hex');
    await prisma_js_1.prisma.refreshToken.create({
        data: {
            token: refreshToken,
            expiresAt: (0, date_fns_1.addDays)(new Date(), 7), // 7 days
            userId,
            ownerId,
        },
    });
    return refreshToken;
}
async function login(input) {
    // First, check if this is a platform owner
    const owner = await prisma_js_1.prisma.owner.findUnique({
        where: { email: input.email },
    });
    if (owner) {
        // Check if account is locked
        if (owner.lockedUntil && new Date() < owner.lockedUntil) {
            throw (0, errorHandler_js_1.unauthorized)('Account is locked. Please try again later.');
        }
        const isValid = await (0, password_js_1.comparePassword)(input.password, owner.password);
        if (!isValid) {
            // Increment failed attempts
            await prisma_js_1.prisma.owner.update({
                where: { id: owner.id },
                data: {
                    failedLoginAttempts: owner.failedLoginAttempts + 1,
                    lockedUntil: owner.failedLoginAttempts + 1 >= 5
                        ? new Date(Date.now() + 30 * 60 * 1000) // Lock for 30 minutes
                        : null,
                },
            });
            throw (0, errorHandler_js_1.unauthorized)('Invalid email or password');
        }
        // Reset failed attempts on successful login
        const updatedOwner = await prisma_js_1.prisma.owner.update({
            where: { id: owner.id },
            data: {
                failedLoginAttempts: 0,
                lockedUntil: null,
            },
        });
        const accessToken = (0, jwt_js_1.generateToken)({
            userId: owner.id,
            email: owner.email,
            role: 'OWNER',
            isOwner: true,
        });
        const refreshToken = await generateRefreshToken(undefined, owner.id);
        return {
            accessToken,
            refreshToken,
            user: {
                id: updatedOwner.id,
                email: updatedOwner.email,
                name: updatedOwner.name,
                role: 'OWNER',
                isOwner: true,
            },
        };
    }
    // Otherwise, check if this is a business user
    const user = await prisma_js_1.prisma.user.findUnique({
        where: { email: input.email },
        include: {
            business: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    isActive: true,
                },
            },
        },
    });
    if (!user) {
        throw (0, errorHandler_js_1.unauthorized)('Invalid email or password');
    }
    // Check if account is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
        throw (0, errorHandler_js_1.unauthorized)('Account is locked. Please try again later.');
    }
    // Check if business is active
    if (!user.business.isActive) {
        throw (0, errorHandler_js_1.unauthorized)('Business account is inactive');
    }
    const isValid = await (0, password_js_1.comparePassword)(input.password, user.password);
    if (!isValid) {
        // Increment failed attempts
        const updatedUser = await prisma_js_1.prisma.user.update({
            where: { id: user.id },
            data: {
                failedLoginAttempts: user.failedLoginAttempts + 1,
                lockedUntil: user.failedLoginAttempts + 1 >= 5
                    ? new Date(Date.now() + 30 * 60 * 1000) // Lock for 30 minutes
                    : null,
            },
        });
        throw (0, errorHandler_js_1.unauthorized)('Invalid email or password');
    }
    // Reset failed attempts on successful login
    const updatedUser = await prisma_js_1.prisma.user.update({
        where: { id: user.id },
        data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
        },
    });
    const accessToken = (0, jwt_js_1.generateToken)({
        userId: user.id,
        email: user.email,
        role: user.role,
        businessId: user.businessId,
        isOwner: false,
    });
    const refreshToken = await generateRefreshToken(user.id, undefined);
    return {
        accessToken,
        refreshToken,
        user: {
            id: updatedUser.id,
            email: updatedUser.email,
            name: updatedUser.name,
            role: updatedUser.role,
            businessId: updatedUser.businessId,
            business: user.business,
            isOwner: false,
        },
    };
}
async function register(input) {
    const existing = await prisma_js_1.prisma.user.findUnique({
        where: { email: input.email },
    });
    if (existing) {
        throw (0, errorHandler_js_1.badRequest)('Email already registered');
    }
    // Verify business exists and is active
    const business = await prisma_js_1.prisma.business.findUnique({
        where: { id: input.businessId },
    });
    if (!business) {
        throw (0, errorHandler_js_1.badRequest)('Business not found');
    }
    if (!business.isActive) {
        throw (0, errorHandler_js_1.badRequest)('Business is inactive');
    }
    const hashedPassword = await (0, password_js_1.hashPassword)(input.password);
    const user = await prisma_js_1.prisma.user.create({
        data: {
            email: input.email,
            password: hashedPassword,
            name: input.name,
            role: 'STAFF',
            businessId: input.businessId,
        },
        include: {
            business: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
        },
    });
    const accessToken = (0, jwt_js_1.generateToken)({
        userId: user.id,
        email: user.email,
        role: user.role,
        businessId: user.businessId,
        isOwner: false,
    });
    const refreshToken = await generateRefreshToken(user.id, undefined);
    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            businessId: user.businessId,
            business: user.business,
            isOwner: false,
        },
    };
}
async function getUserById(id) {
    // First check if this is an owner
    const owner = await prisma_js_1.prisma.owner.findUnique({
        where: { id },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
        },
    });
    if (owner) {
        return {
            ...owner,
            role: 'OWNER',
            isOwner: true,
        };
    }
    // Otherwise, check for business user
    const user = await prisma_js_1.prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            businessId: true,
            createdAt: true,
            business: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
        },
    });
    if (!user) {
        return null;
    }
    return {
        ...user,
        isOwner: false,
    };
}
// Create initial admin for a business
async function createBusinessAdmin(email, password, name, businessId) {
    const hashedPassword = await (0, password_js_1.hashPassword)(password);
    return prisma_js_1.prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            name,
            role: 'ADMIN',
            businessId,
        },
    });
}
//# sourceMappingURL=auth.service.js.map