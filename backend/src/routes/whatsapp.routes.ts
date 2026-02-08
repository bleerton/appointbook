import { Router, Request, Response } from 'express';
import {
  handleWhatsAppWebhookVerification,
  handleIncomingWhatsAppMessage,
  configureBusinessWhatsApp,
  getBusinessWhatsAppConfig,
  getConversations,
  getConversationHistory,
  resetConversation
} from '../controllers/whatsapp.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireTenant } from '../middleware/tenant.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { webhookRateLimiter, configRateLimiter } from '../middleware/whatsapp-rate-limit.middleware.js';
import { WhatsAppWebhookSchema, WhatsAppConfigSchema } from '../schemas/whatsapp.schema.js';

const router = Router();

// Public webhook endpoints (no auth required)
// GET request for Twilio webhook verification
router.get('/webhook', handleWhatsAppWebhookVerification);

// POST request for incoming messages
// Rate limited to prevent DoS and validated against schema
router.post(
  '/webhook',
  webhookRateLimiter,
  validateRequest(WhatsAppWebhookSchema),
  handleIncomingWhatsAppMessage
);

// Protected business owner endpoints
// Configure WhatsApp for a business
router.post(
  '/configure/:businessId',
  authenticate,
  requireTenant,
  configRateLimiter,
  validateRequest(WhatsAppConfigSchema),
  configureBusinessWhatsApp
);

// Get WhatsApp configuration for a business
router.get(
  '/config/:businessId',
  authenticate,
  requireTenant,
  configRateLimiter,
  getBusinessWhatsAppConfig
);

// Get active conversations for a business (admin)
router.get(
  '/conversations/:businessId',
  authenticate,
  requireTenant,
  configRateLimiter,
  getConversations
);

// Get full conversation history
router.get(
  '/conversations/:businessId/:conversationId',
  authenticate,
  requireTenant,
  configRateLimiter,
  getConversationHistory
);

// Reset a conversation (admin)
router.post(
  '/conversations/:businessId/:conversationId/reset',
  authenticate,
  requireTenant,
  configRateLimiter,
  resetConversation
);

export default router;
