"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAll = getAll;
exports.getById = getById;
exports.create = create;
exports.update = update;
exports.remove = remove;
const prisma_js_1 = require("../lib/prisma.js");
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const tenant_middleware_js_1 = require("../middleware/tenant.middleware.js");
async function getAll(req, res, next) {
    try {
        // For public access, use query param; for authenticated users, use their businessId
        let businessId;
        if (req.user?.businessId) {
            businessId = req.user.businessId;
        }
        else if (req.query.businessId) {
            businessId = req.query.businessId;
        }
        else {
            res.status(400).json({ error: 'Business ID is required' });
            return;
        }
        const services = await prisma_js_1.prisma.service.findMany({
            where: { active: true, businessId },
            orderBy: { name: 'asc' },
        });
        res.json(services);
    }
    catch (error) {
        next(error);
    }
}
async function getById(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const service = await prisma_js_1.prisma.service.findFirst({
            where: { id: req.params.id, businessId },
        });
        if (!service) {
            throw (0, errorHandler_js_1.notFound)('Service not found');
        }
        res.json(service);
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const service = await prisma_js_1.prisma.service.create({
            data: {
                ...req.body,
                businessId,
            },
        });
        res.status(201).json(service);
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const existing = await prisma_js_1.prisma.service.findFirst({
            where: { id: req.params.id, businessId },
        });
        if (!existing) {
            throw (0, errorHandler_js_1.notFound)('Service not found');
        }
        const service = await prisma_js_1.prisma.service.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(service);
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const existing = await prisma_js_1.prisma.service.findFirst({
            where: { id: req.params.id, businessId },
        });
        if (!existing) {
            throw (0, errorHandler_js_1.notFound)('Service not found');
        }
        // Soft delete by setting active to false
        await prisma_js_1.prisma.service.update({
            where: { id: req.params.id },
            data: { active: false },
        });
        res.status(204).send();
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=services.controller.js.map