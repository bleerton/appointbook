"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWhatsAppWebhookVerification = handleWhatsAppWebhookVerification;
exports.handleIncomingWhatsAppMessage = handleIncomingWhatsAppMessage;
exports.configureBusinessWhatsApp = configureBusinessWhatsApp;
exports.getBusinessWhatsAppConfig = getBusinessWhatsAppConfig;
exports.getConversations = getConversations;
exports.getConversationHistory = getConversationHistory;
exports.resetConversation = resetConversation;
const twilio_service_js_1 = require("../services/twilio.service.js");
const conversation_service_js_1 = require("../services/conversation.service.js");
const prisma_js_1 = require("../lib/prisma.js");
async function handleWhatsAppWebhookVerification(req, res) {
    // Twilio sends a GET request with hub.challenge parameter for webhook verification
    const challenge = req.query['hub.challenge'];
    if (challenge) {
        return res.status(200).send(challenge);
    }
    return res.status(400).json({ error: 'No challenge provided' });
}
async function handleIncomingWhatsAppMessage(req, res) {
    try {
        // Validate Twilio signature
        const validationUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
        if (!(0, twilio_service_js_1.validateTwilioSignature)(req, undefined, validationUrl)) {
            console.warn('Invalid Twilio signature');
            return res.status(403).json({ error: 'Invalid signature' });
        }
        if (process.env.NODE_ENV === 'development') {
            console.log('Raw request body:', JSON.stringify(req.body, null, 2));
        }
        const { From, To, Body } = req.body;
        if (!From || !To || !Body) {
            console.error('Missing required WhatsApp webhook fields');
            return res.sendStatus(200); // Return 200 to avoid Twilio retries
        }
        // Validate message body length
        if (typeof Body !== 'string' || Body.length === 0 || Body.length > 4096) {
            console.error('Invalid message body');
            return res.sendStatus(200);
        }
        // Extract phone numbers (remove 'whatsapp:' prefix if present)
        const userPhone = From.replace('whatsapp:', '');
        const businessPhone = To.replace('whatsapp:', '');
        if (process.env.NODE_ENV === 'development') {
            console.log(`Incoming WhatsApp message (${userPhone.slice(-4)} to ${businessPhone.slice(-4)})`);
        }
        // Find business by WhatsApp phone number
        const businessMapping = await prisma_js_1.prisma.whatsAppBusinessPhone.findUnique({
            where: { phoneNumber: businessPhone }
        });
        if (!businessMapping) {
            console.warn('WhatsApp business mapping not found');
            await (0, twilio_service_js_1.sendWhatsAppMessage)(userPhone, "Sorry, this number is not registered for WhatsApp bookings. Please contact support.");
            return res.sendStatus(200);
        }
        // Check if WhatsApp integration is active
        if (!businessMapping.isActive) {
            await (0, twilio_service_js_1.sendWhatsAppMessage)(userPhone, "Sorry, WhatsApp bookings are currently disabled for this business.");
            return res.sendStatus(200);
        }
        // Process the conversation
        const response = await (0, conversation_service_js_1.processConversation)(userPhone, businessMapping.businessId, Body);
        // Send response back via Twilio
        await (0, twilio_service_js_1.sendWhatsAppMessage)(userPhone, response, businessPhone);
        return res.sendStatus(200);
    }
    catch (error) {
        console.error('Error handling WhatsApp message:', error);
        // Try to send error message to user if we have their phone
        const { From } = req.body;
        if (From) {
            try {
                const userPhone = From.replace('whatsapp:', '');
                await (0, twilio_service_js_1.sendWhatsAppMessage)(userPhone, "Sorry, something went wrong. Please try again.");
            }
            catch (sendError) {
                console.error('Error sending error message:', sendError);
            }
        }
        return res.sendStatus(200); // Still return 200 to avoid retries
    }
}
async function configureBusinessWhatsApp(req, res) {
    try {
        const { businessId } = req.params;
        const { phoneNumber, twilioSid, isActive } = req.body;
        if (!phoneNumber) {
            return res.status(400).json({ error: 'Phone number is required' });
        }
        // Verify the business exists and belongs to the authenticated user
        const business = await prisma_js_1.prisma.business.findUnique({
            where: { id: businessId }
        });
        if (!business) {
            return res.status(404).json({ error: 'Business not found' });
        }
        // Upsert WhatsApp phone configuration
        const result = await prisma_js_1.prisma.whatsAppBusinessPhone.upsert({
            where: { businessId },
            update: {
                phoneNumber,
                twilioSid: twilioSid || undefined,
                isActive: isActive !== undefined ? isActive : true
            },
            create: {
                businessId,
                phoneNumber,
                twilioSid: twilioSid || undefined,
                isActive: isActive !== undefined ? isActive : true
            }
        });
        return res.json({
            message: 'WhatsApp configuration saved',
            data: result
        });
    }
    catch (error) {
        console.error('Error configuring WhatsApp:', error);
        return res.status(500).json({ error: 'Failed to save configuration' });
    }
}
async function getBusinessWhatsAppConfig(req, res) {
    try {
        const { businessId } = req.params;
        const config = await prisma_js_1.prisma.whatsAppBusinessPhone.findUnique({
            where: { businessId }
        });
        if (!config) {
            return res.status(404).json({ error: 'WhatsApp not configured for this business' });
        }
        return res.json(config);
    }
    catch (error) {
        console.error('Error fetching WhatsApp config:', error);
        return res.status(500).json({ error: 'Failed to fetch configuration' });
    }
}
async function getConversations(req, res) {
    try {
        const { businessId } = req.params;
        const { limit = '20', offset = '0' } = req.query;
        const conversations = await prisma_js_1.prisma.whatsAppConversation.findMany({
            where: { businessId },
            include: {
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 5 // Last 5 messages
                }
            },
            orderBy: { lastMessageAt: 'desc' },
            take: parseInt(limit),
            skip: parseInt(offset)
        });
        const total = await prisma_js_1.prisma.whatsAppConversation.count({
            where: { businessId }
        });
        return res.json({
            conversations,
            total,
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
    }
    catch (error) {
        console.error('Error fetching conversations:', error);
        return res.status(500).json({ error: 'Failed to fetch conversations' });
    }
}
async function getConversationHistory(req, res) {
    try {
        const { conversationId } = req.params;
        const conversation = await prisma_js_1.prisma.whatsAppConversation.findUnique({
            where: { id: conversationId },
            include: {
                messages: {
                    orderBy: { createdAt: 'asc' }
                }
            }
        });
        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }
        return res.json(conversation);
    }
    catch (error) {
        console.error('Error fetching conversation history:', error);
        return res.status(500).json({ error: 'Failed to fetch conversation' });
    }
}
async function resetConversation(req, res) {
    try {
        const { conversationId } = req.params;
        const conversation = await prisma_js_1.prisma.whatsAppConversation.findUnique({
            where: { id: conversationId }
        });
        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }
        const updated = await prisma_js_1.prisma.whatsAppConversation.update({
            where: { id: conversationId },
            data: {
                state: 'GREETING',
                context: {},
                lastMessageAt: new Date()
            }
        });
        return res.json({
            message: 'Conversation reset',
            data: updated
        });
    }
    catch (error) {
        console.error('Error resetting conversation:', error);
        return res.status(500).json({ error: 'Failed to reset conversation' });
    }
}
//# sourceMappingURL=whatsapp.controller.js.map