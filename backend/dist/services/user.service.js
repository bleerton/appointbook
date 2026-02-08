"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const prisma_1 = require("../lib/prisma");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class UserService {
    async getAllUsers(businessId) {
        return await prisma_1.prisma.user.findMany({
            where: { businessId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                phone: true,
                specialization: true,
                licenseNumber: true,
                department: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getUserById(id, businessId) {
        return await prisma_1.prisma.user.findFirst({
            where: { id, businessId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                phone: true,
                specialization: true,
                licenseNumber: true,
                department: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }
    async createUser(input, businessId) {
        // Check if email already exists
        const existingUser = await prisma_1.prisma.user.findUnique({
            where: { email: input.email },
        });
        if (existingUser) {
            throw new Error('Email already in use');
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(input.password, 10);
        return await prisma_1.prisma.user.create({
            data: {
                email: input.email,
                password: hashedPassword,
                name: input.name,
                role: input.role,
                phone: input.phone,
                specialization: input.specialization,
                licenseNumber: input.licenseNumber,
                department: input.department,
                businessId,
                isActive: true,
            },
        });
    }
    async updateUser(id, input, businessId) {
        // Verify user belongs to business
        const user = await prisma_1.prisma.user.findFirst({
            where: { id, businessId },
        });
        if (!user) {
            throw new Error('User not found');
        }
        // Check email uniqueness if email is being updated
        if (input.email && input.email !== user.email) {
            const existingUser = await prisma_1.prisma.user.findUnique({
                where: { email: input.email },
            });
            if (existingUser) {
                throw new Error('Email already in use');
            }
        }
        return await prisma_1.prisma.user.update({
            where: { id },
            data: {
                email: input.email,
                name: input.name,
                role: input.role,
                phone: input.phone,
                specialization: input.specialization,
                licenseNumber: input.licenseNumber,
                department: input.department,
                isActive: input.isActive,
            },
        });
    }
    async deleteUser(id, businessId) {
        // Verify user belongs to business
        const user = await prisma_1.prisma.user.findFirst({
            where: { id, businessId },
        });
        if (!user) {
            throw new Error('User not found');
        }
        // Soft delete by marking inactive
        await prisma_1.prisma.user.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async activateUser(id, businessId) {
        const user = await prisma_1.prisma.user.findFirst({
            where: { id, businessId },
        });
        if (!user) {
            throw new Error('User not found');
        }
        return await prisma_1.prisma.user.update({
            where: { id },
            data: { isActive: true },
        });
    }
    async deactivateUser(id, businessId) {
        const user = await prisma_1.prisma.user.findFirst({
            where: { id, businessId },
        });
        if (!user) {
            throw new Error('User not found');
        }
        return await prisma_1.prisma.user.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async getUsersByRole(role, businessId) {
        return await prisma_1.prisma.user.findMany({
            where: { role, businessId, isActive: true },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                phone: true,
                specialization: true,
                licenseNumber: true,
                department: true,
            },
        });
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
//# sourceMappingURL=user.service.js.map