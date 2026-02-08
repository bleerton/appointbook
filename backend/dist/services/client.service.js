"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllClients = getAllClients;
exports.getClientById = getClientById;
exports.getClientByPhone = getClientByPhone;
exports.createClient = createClient;
exports.updateClient = updateClient;
exports.deleteClient = deleteClient;
exports.getOrCreateClient = getOrCreateClient;
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const prisma_js_1 = require("../lib/prisma.js");
async function getAllClients(businessId) {
    return prisma_js_1.prisma.client.findMany({
        where: { businessId },
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: { appointments: true },
            },
        },
    });
}
async function getClientById(id, businessId) {
    const client = await prisma_js_1.prisma.client.findFirst({
        where: { id, businessId },
        include: {
            appointments: {
                include: {
                    service: true,
                },
                orderBy: { date: 'desc' },
                take: 10,
            },
        },
    });
    if (!client) {
        throw (0, errorHandler_js_1.notFound)('Client not found');
    }
    return client;
}
async function getClientByPhone(phone, businessId) {
    return prisma_js_1.prisma.client.findFirst({
        where: { phone, businessId },
        include: {
            appointments: {
                where: {
                    status: { in: ['PENDING', 'CONFIRMED'] },
                },
                include: {
                    service: true,
                },
                orderBy: { date: 'asc' },
            },
        },
    });
}
async function createClient(input, businessId) {
    const existing = await prisma_js_1.prisma.client.findFirst({
        where: { phone: input.phone, businessId },
    });
    if (existing) {
        throw (0, errorHandler_js_1.badRequest)('Client with this phone number already exists');
    }
    return prisma_js_1.prisma.client.create({
        data: {
            ...input,
            businessId,
        },
    });
}
async function updateClient(id, input, businessId) {
    const client = await prisma_js_1.prisma.client.findFirst({
        where: { id, businessId },
    });
    if (!client) {
        throw (0, errorHandler_js_1.notFound)('Client not found');
    }
    // Check phone uniqueness if updating phone
    if (input.phone && input.phone !== client.phone) {
        const existing = await prisma_js_1.prisma.client.findFirst({
            where: { phone: input.phone, businessId },
        });
        if (existing) {
            throw (0, errorHandler_js_1.badRequest)('Client with this phone number already exists');
        }
    }
    return prisma_js_1.prisma.client.update({
        where: { id },
        data: input,
    });
}
async function deleteClient(id, businessId) {
    const client = await prisma_js_1.prisma.client.findFirst({
        where: { id, businessId },
        include: {
            _count: {
                select: {
                    appointments: {
                        where: {
                            status: { in: ['PENDING', 'CONFIRMED'] },
                        },
                    },
                },
            },
        },
    });
    if (!client) {
        throw (0, errorHandler_js_1.notFound)('Client not found');
    }
    if (client._count.appointments > 0) {
        throw (0, errorHandler_js_1.badRequest)('Cannot delete client with active appointments');
    }
    return prisma_js_1.prisma.client.delete({
        where: { id },
    });
}
async function getOrCreateClient(input, businessId) {
    let client = await prisma_js_1.prisma.client.findFirst({
        where: { phone: input.phone, businessId },
    });
    if (!client) {
        client = await prisma_js_1.prisma.client.create({
            data: {
                ...input,
                businessId,
            },
        });
    }
    else if (input.name && input.name !== client.name) {
        // Update name if provided and different
        client = await prisma_js_1.prisma.client.update({
            where: { id: client.id },
            data: { name: input.name, email: input.email || client.email },
        });
    }
    return client;
}
//# sourceMappingURL=client.service.js.map