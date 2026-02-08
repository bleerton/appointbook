"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const whatsapp_controller_js_1 = require("../controllers/whatsapp.controller.js");
const auth_js_1 = require("../middleware/auth.js");
const tenant_middleware_js_1 = require("../middleware/tenant.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const whatsapp_rate_limit_middleware_js_1 = require("../middleware/whatsapp-rate-limit.middleware.js");
const whatsapp_schema_js_1 = require("../schemas/whatsapp.schema.js");
const router = (0, express_1.Router)();
// Public webhook endpoints (no auth required)
// GET request for Twilio webhook verification
router.get('/webhook', whatsapp_controller_js_1.handleWhatsAppWebhookVerification);
// POST request for incoming messages
// Rate limited to prevent DoS and validated against schema
router.post('/webhook', whatsapp_rate_limit_middleware_js_1.webhookRateLimiter, (0, validate_middleware_js_1.validateRequest)(whatsapp_schema_js_1.WhatsAppWebhookSchema), whatsapp_controller_js_1.handleIncomingWhatsAppMessage);
// Protected business owner endpoints
// Configure WhatsApp for a business
router.post('/configure/:businessId', auth_js_1.authenticate, tenant_middleware_js_1.requireTenant, whatsapp_rate_limit_middleware_js_1.configRateLimiter, (0, validate_middleware_js_1.validateRequest)(whatsapp_schema_js_1.WhatsAppConfigSchema), whatsapp_controller_js_1.configureBusinessWhatsApp);
// Get WhatsApp configuration for a business
router.get('/config/:businessId', auth_js_1.authenticate, tenant_middleware_js_1.requireTenant, whatsapp_rate_limit_middleware_js_1.configRateLimiter, whatsapp_controller_js_1.getBusinessWhatsAppConfig);
// Get active conversations for a business (admin)
router.get('/conversations/:businessId', auth_js_1.authenticate, tenant_middleware_js_1.requireTenant, whatsapp_rate_limit_middleware_js_1.configRateLimiter, whatsapp_controller_js_1.getConversations);
// Get full conversation history
router.get('/conversations/:businessId/:conversationId', auth_js_1.authenticate, tenant_middleware_js_1.requireTenant, whatsapp_rate_limit_middleware_js_1.configRateLimiter, whatsapp_controller_js_1.getConversationHistory);
// Reset a conversation (admin)
router.post('/conversations/:businessId/:conversationId/reset', auth_js_1.authenticate, tenant_middleware_js_1.requireTenant, whatsapp_rate_limit_middleware_js_1.configRateLimiter, whatsapp_controller_js_1.resetConversation);
exports.default = router;
//# sourceMappingURL=whatsapp.routes.js.map