"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendWhatsAppMessage = sendWhatsAppMessage;
exports.validateTwilioSignature = validateTwilioSignature;
exports.getMessageStatus = getMessageStatus;
const twilio_1 = __importDefault(require("twilio"));
// Lazy-load Twilio client to handle missing credentials gracefully
let client = null;
function getClient() {
    if (!client) {
        if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
            throw new Error('Twilio credentials not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env');
        }
        client = (0, twilio_1.default)(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    }
    return client;
}
async function sendWhatsAppMessage(to, message, from) {
    try {
        const client = getClient();
        // Normalize the 'to' number - remove whatsapp: prefix if present
        let toNumber = to.replace('whatsapp:', '');
        // Ensure it has whatsapp: prefix for the API call
        const toFormatted = toNumber.startsWith('+') ? `whatsapp:${toNumber}` : `whatsapp:+${toNumber}`;
        // Use provided 'from' or default to configured Twilio WhatsApp number
        let fromNumber = from || process.env.TWILIO_WHATSAPP_NUMBER;
        if (!fromNumber) {
            throw new Error('WhatsApp sender number not configured. Provide from parameter or set TWILIO_WHATSAPP_NUMBER');
        }
        // Ensure 'from' has whatsapp: prefix
        if (!fromNumber.startsWith('whatsapp:')) {
            fromNumber = `whatsapp:${fromNumber}`;
        }
        if (process.env.NODE_ENV === 'development') {
            console.log(`Sending WhatsApp message: "${message.substring(0, 50)}..."`);
        }
        const result = await client.messages.create({
            from: fromNumber,
            to: toFormatted,
            body: message
        });
        if (process.env.NODE_ENV === 'development') {
            console.log(`✅ Message sent successfully with SID: ${result.sid}`);
        }
        return result;
    }
    catch (error) {
        // Log specific error codes without exposing sensitive data
        if (error.code === 21910) {
            console.error('Twilio error 21910: Invalid channel pair - verify phone numbers and sandbox setup');
        }
        else if (error.code === 63038) {
            console.error('Twilio error 63038: Rate limit exceeded - contact support to increase message quota');
        }
        else if (error.status) {
            console.error(`Twilio error (${error.status}): ${error.message}`);
        }
        else {
            console.error('Error sending WhatsApp message:', error.message);
        }
        throw error;
    }
}
function validateTwilioSignature(req, expectedSignature, url) {
    const twilioSignature = req.headers['x-twilio-signature'] || '';
    const signature = expectedSignature || twilioSignature;
    if (!signature) {
        return false;
    }
    // Always validate in production
    if (process.env.NODE_ENV === 'production') {
        if (!process.env.TWILIO_AUTH_TOKEN) {
            console.error('Twilio validation failed: TWILIO_AUTH_TOKEN not configured');
            return false;
        }
        // Build the URL for validation - should be passed in or reconstructed
        const validationUrl = url || `${req.protocol}://${req.get('host')}${req.originalUrl}`;
        try {
            const client = getClient();
            return client.validateRequest(process.env.TWILIO_AUTH_TOKEN, signature, validationUrl, req.body);
        }
        catch (error) {
            console.error('Error validating Twilio signature:', error);
            return false;
        }
    }
    // Development mode: allow requests but log a warning
    if (process.env.NODE_ENV === 'development') {
        console.warn('[DEV] Skipping Twilio signature validation - development mode');
        return true;
    }
    // Default to rejecting unvalidated requests
    return false;
}
async function getMessageStatus(messageSid) {
    try {
        const client = getClient();
        return await client.messages(messageSid).fetch();
    }
    catch (error) {
        console.error('Error fetching message status:', error);
        throw error;
    }
}
//# sourceMappingURL=twilio.service.js.map