"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ownerLogin = ownerLogin;
exports.getOwnerById = getOwnerById;
exports.getPlatformStats = getPlatformStats;
exports.createOwner = createOwner;
const password_js_1 = require("../utils/password.js");
const prisma_js_1 = require("../lib/prisma.js");
const jwt_js_1 = require("../utils/jwt.js");
const errorHandler_js_1 = require("../middleware/errorHandler.js");
async function ownerLogin(input) {
    const owner = await prisma_js_1.prisma.owner.findUnique({
        where: { email: input.email },
    });
    if (!owner) {
        throw (0, errorHandler_js_1.unauthorized)('Invalid email or password');
    }
    const isValid = await (0, password_js_1.comparePassword)(input.password, owner.password);
    if (!isValid) {
        throw (0, errorHandler_js_1.unauthorized)('Invalid email or password');
    }
    const token = (0, jwt_js_1.generateToken)({
        userId: owner.id,
        email: owner.email,
        role: 'OWNER',
        isOwner: true,
    });
    return {
        token,
        user: {
            id: owner.id,
            email: owner.email,
            name: owner.name,
            role: 'OWNER',
            isOwner: true,
        },
    };
}
async function getOwnerById(id) {
    return prisma_js_1.prisma.owner.findUnique({
        where: { id },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
        },
    });
}
async function getPlatformStats() {
    const [totalBusinesses, activeBusinesses, totalUsers, totalAppointments] = await Promise.all([
        prisma_js_1.prisma.business.count(),
        prisma_js_1.prisma.business.count({ where: { isActive: true } }),
        prisma_js_1.prisma.user.count(),
        prisma_js_1.prisma.appointment.count(),
    ]);
    return {
        totalBusinesses,
        activeBusinesses,
        totalUsers,
        totalAppointments,
    };
}
async function createOwner(email, password, name) {
    const hashedPassword = await (0, password_js_1.hashPassword)(password);
    return prisma_js_1.prisma.owner.create({
        data: {
            email,
            password: hashedPassword,
            name,
        },
    });
}
//# sourceMappingURL=owner.service.js.map