"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const feature_flag_service_1 = require("../services/feature-flag.service");
const auth_1 = require("../middleware/auth");
const tenant_middleware_1 = require("../middleware/tenant.middleware");
const router = (0, express_1.Router)();
// Get all features
router.get('/', auth_1.authenticate, async (req, res) => {
    try {
        const features = await feature_flag_service_1.featureFlagService.getAllFeatures();
        res.json(features);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch features' });
    }
});
// Get features for current user's role
router.get('/my-features', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const user = req.user;
        const features = await feature_flag_service_1.featureFlagService.getUserFeatures(user.role, user.businessId);
        res.json({ features });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch user features' });
    }
});
// Get features for specific role
router.get('/role/:role', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const user = req.user;
        // Only admins can view other roles' features
        if (user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { role } = req.params;
        const roleFeatures = await feature_flag_service_1.featureFlagService.getRoleFeatures(role, user.businessId);
        res.json(roleFeatures);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch role features' });
    }
});
// Update features for specific role (bulk)
router.put('/role/:role', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const user = req.user;
        // Only admins can update features
        if (user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { role } = req.params;
        const { features } = req.body;
        if (!Array.isArray(features)) {
            return res.status(400).json({
                error: 'Features must be an array of { featureId, enabled }',
            });
        }
        await feature_flag_service_1.featureFlagService.updateRoleFeatures(role, user.businessId, features);
        const updated = await feature_flag_service_1.featureFlagService.getRoleFeatures(role, user.businessId);
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update role features' });
    }
});
exports.default = router;
//# sourceMappingURL=feature-flags.routes.js.map