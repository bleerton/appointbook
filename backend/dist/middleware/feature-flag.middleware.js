"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireFeature = requireFeature;
const feature_flag_service_1 = require("../services/feature-flag.service");
function requireFeature(featureKey) {
    return async (req, res, next) => {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        if (!user.businessId) {
            return res.status(403).json({ error: 'No business context' });
        }
        try {
            const enabled = await feature_flag_service_1.featureFlagService.isFeatureEnabled(user.role, featureKey, user.businessId);
            if (!enabled) {
                return res.status(403).json({
                    error: 'Feature not enabled for your role',
                    feature: featureKey,
                });
            }
            next();
        }
        catch (error) {
            return res.status(500).json({ error: 'Feature flag check failed' });
        }
    };
}
//# sourceMappingURL=feature-flag.middleware.js.map