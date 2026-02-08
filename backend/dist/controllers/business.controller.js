"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBySlug = getBySlug;
const prisma_js_1 = require("../lib/prisma.js");
const errorHandler_js_1 = require("../middleware/errorHandler.js");
async function getBySlug(req, res, next) {
    try {
        const { slug } = req.params;
        const business = await prisma_js_1.prisma.business.findUnique({
            where: { slug },
            select: {
                id: true,
                name: true,
                slug: true,
                logo: true,
                phone: true,
                address: true,
                isActive: true,
            },
        });
        if (!business) {
            throw (0, errorHandler_js_1.notFound)('Business not found');
        }
        res.json(business);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=business.controller.js.map