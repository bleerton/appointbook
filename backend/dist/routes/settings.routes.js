"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const tenant_middleware_1 = require("../middleware/tenant.middleware");
const feature_flag_middleware_1 = require("../middleware/feature-flag.middleware");
const settings_service_1 = require("../services/settings.service");
const router = (0, express_1.Router)();
// Get settings
router.get('/', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('settings.view'), async (req, res) => {
    try {
        const settings = await settings_service_1.settingsService.getSettings(req.user.businessId);
        res.json(settings);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});
// Update settings
router.put('/', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('settings.edit'), async (req, res) => {
    try {
        const { businessName, workStart, workEnd, lunchStart, lunchEnd, slotDuration, bufferTime } = req.body;
        const input = {
            businessName,
            workStart,
            workEnd,
            lunchStart,
            lunchEnd,
            slotDuration: slotDuration ? parseInt(slotDuration) : undefined,
            bufferTime: bufferTime ? parseInt(bufferTime) : undefined,
        };
        const settings = await settings_service_1.settingsService.updateSettings(req.user.businessId, input);
        res.json(settings);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update settings' });
    }
});
exports.default = router;
//# sourceMappingURL=settings.routes.js.map