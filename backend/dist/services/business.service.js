"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllBusinesses = getAllBusinesses;
exports.getBusinessById = getBusinessById;
exports.getBusinessBySlug = getBusinessBySlug;
exports.createBusiness = createBusiness;
exports.createBusinessWithAdmin = createBusinessWithAdmin;
exports.updateBusiness = updateBusiness;
exports.toggleBusinessActive = toggleBusinessActive;
exports.deleteBusiness = deleteBusiness;
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const prisma_js_1 = require("../lib/prisma.js");
const password_js_1 = require("../utils/password.js");
async function getAllBusinesses() {
    return prisma_js_1.prisma.business.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: {
                    users: true,
                    clients: true,
                    appointments: true,
                },
            },
        },
    });
}
async function getBusinessById(id) {
    const business = await prisma_js_1.prisma.business.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    users: true,
                    clients: true,
                    appointments: true,
                    services: true,
                },
            },
            settings: true,
        },
    });
    if (!business) {
        throw (0, errorHandler_js_1.notFound)('Business not found');
    }
    return business;
}
async function getBusinessBySlug(slug) {
    const business = await prisma_js_1.prisma.business.findUnique({
        where: { slug },
    });
    if (!business) {
        throw (0, errorHandler_js_1.notFound)('Business not found');
    }
    return business;
}
async function createBusiness(input) {
    // Check slug uniqueness
    const existing = await prisma_js_1.prisma.business.findUnique({
        where: { slug: input.slug },
    });
    if (existing) {
        throw (0, errorHandler_js_1.badRequest)('A business with this slug already exists');
    }
    // Create business with default settings
    const business = await prisma_js_1.prisma.business.create({
        data: {
            name: input.name,
            slug: input.slug,
            email: input.email,
            phone: input.phone,
            address: input.address,
            logo: input.logo,
            settings: {
                create: {
                    businessName: input.name,
                },
            },
        },
        include: {
            settings: true,
        },
    });
    return business;
}
async function createBusinessWithAdmin(input) {
    // Check slug uniqueness
    const existingBusiness = await prisma_js_1.prisma.business.findUnique({
        where: { slug: input.slug },
    });
    if (existingBusiness) {
        throw (0, errorHandler_js_1.badRequest)('A business with this slug already exists');
    }
    // Check admin email uniqueness
    const existingUser = await prisma_js_1.prisma.user.findUnique({
        where: { email: input.adminEmail },
    });
    if (existingUser) {
        throw (0, errorHandler_js_1.badRequest)('A user with this email already exists');
    }
    const hashedPassword = await (0, password_js_1.hashPassword)(input.adminPassword);
    // Create business with settings and admin user in a transaction
    const business = await prisma_js_1.prisma.$transaction(async (tx) => {
        // Create business
        const newBusiness = await tx.business.create({
            data: {
                name: input.name,
                slug: input.slug,
                email: input.email,
                phone: input.phone,
                address: input.address,
                logo: input.logo,
                settings: {
                    create: {
                        businessName: input.name,
                    },
                },
            },
        });
        // Create admin user for the business
        await tx.user.create({
            data: {
                email: input.adminEmail,
                password: hashedPassword,
                name: input.adminName,
                role: 'ADMIN',
                businessId: newBusiness.id,
            },
        });
        return tx.business.findUnique({
            where: { id: newBusiness.id },
            include: {
                settings: true,
                users: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        role: true,
                    },
                },
                _count: {
                    select: {
                        users: true,
                        clients: true,
                        appointments: true,
                    },
                },
            },
        });
    });
    return business;
}
async function updateBusiness(id, input) {
    const business = await prisma_js_1.prisma.business.findUnique({
        where: { id },
    });
    if (!business) {
        throw (0, errorHandler_js_1.notFound)('Business not found');
    }
    // Check slug uniqueness if updating slug
    if (input.slug && input.slug !== business.slug) {
        const existing = await prisma_js_1.prisma.business.findUnique({
            where: { slug: input.slug },
        });
        if (existing) {
            throw (0, errorHandler_js_1.badRequest)('A business with this slug already exists');
        }
    }
    return prisma_js_1.prisma.business.update({
        where: { id },
        data: input,
    });
}
async function toggleBusinessActive(id, isActive) {
    const business = await prisma_js_1.prisma.business.findUnique({
        where: { id },
    });
    if (!business) {
        throw (0, errorHandler_js_1.notFound)('Business not found');
    }
    return prisma_js_1.prisma.business.update({
        where: { id },
        data: { isActive },
    });
}
async function deleteBusiness(id) {
    const business = await prisma_js_1.prisma.business.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    appointments: true,
                },
            },
        },
    });
    if (!business) {
        throw (0, errorHandler_js_1.notFound)('Business not found');
    }
    // Soft delete by deactivating
    return prisma_js_1.prisma.business.update({
        where: { id },
        data: { isActive: false },
    });
}
//# sourceMappingURL=business.service.js.map