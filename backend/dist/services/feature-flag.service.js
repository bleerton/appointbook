"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.featureFlagService = exports.FeatureFlagService = void 0;
const prisma_1 = require("../lib/prisma");
class FeatureFlagService {
    async getAllFeatures() {
        return await prisma_1.prisma.feature.findMany({
            orderBy: { category: 'asc' },
        });
    }
    async getFeaturesByCategory(category) {
        return await prisma_1.prisma.feature.findMany({
            where: { category },
            orderBy: { name: 'asc' },
        });
    }
    async getUserFeatures(role, businessId) {
        const roleFeatures = await prisma_1.prisma.roleFeature.findMany({
            where: {
                role,
                businessId,
                enabled: true,
            },
            include: {
                feature: true,
            },
        });
        return roleFeatures.map((rf) => rf.feature.key);
    }
    async isFeatureEnabled(role, featureKey, businessId) {
        const feature = await prisma_1.prisma.feature.findUnique({
            where: { key: featureKey },
        });
        if (!feature) {
            return false;
        }
        const roleFeature = await prisma_1.prisma.roleFeature.findUnique({
            where: {
                role_featureId_businessId: {
                    role,
                    featureId: feature.id,
                    businessId,
                },
            },
        });
        return roleFeature?.enabled ?? false;
    }
    async getRoleFeatures(role, businessId) {
        return await prisma_1.prisma.roleFeature.findMany({
            where: {
                role,
                businessId,
            },
            include: {
                feature: true,
            },
            orderBy: {
                feature: {
                    category: 'asc',
                },
            },
        });
    }
    async updateRoleFeatures(role, businessId, updates) {
        const updatePromises = updates.map((update) => prisma_1.prisma.roleFeature.update({
            where: {
                role_featureId_businessId: {
                    role,
                    featureId: update.featureId,
                    businessId,
                },
            },
            data: {
                enabled: update.enabled,
            },
        }));
        await Promise.all(updatePromises);
    }
}
exports.FeatureFlagService = FeatureFlagService;
exports.featureFlagService = new FeatureFlagService();
//# sourceMappingURL=feature-flag.service.js.map