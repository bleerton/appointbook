"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppConfigSchema = exports.WhatsAppWebhookSchema = void 0;
const zod_1 = require("zod");
// E.164 phone number format validation (e.g., +14155238886 or whatsapp:+14155238886)
const phoneNumberRegex = /^(\+)?[1-9]\d{1,14}$/;
exports.WhatsAppWebhookSchema = zod_1.z.object({
    From: zod_1.z
        .string()
        .min(1)
        .refine((val) => {
        const phone = val.replace('whatsapp:', '');
        return phoneNumberRegex.test(phone);
    }, 'Invalid From phone number format'),
    To: zod_1.z
        .string()
        .min(1)
        .refine((val) => {
        const phone = val.replace('whatsapp:', '');
        return phoneNumberRegex.test(phone);
    }, 'Invalid To phone number format'),
    Body: zod_1.z
        .string()
        .min(1, 'Message body cannot be empty')
        .max(4096, 'Message body cannot exceed 4096 characters'),
    // Optional fields that may be included in webhook
    MessageSid: zod_1.z.string().optional(),
    SmsMessageSid: zod_1.z.string().optional(),
    AccountSid: zod_1.z.string().optional(),
    MessageType: zod_1.z.string().optional(),
    ProfileName: zod_1.z.string().optional(),
    WaId: zod_1.z.string().optional(),
    NumMedia: zod_1.z.string().optional(),
    NumSegments: zod_1.z.string().optional(),
    ReferralNumMedia: zod_1.z.string().optional(),
    SmsStatus: zod_1.z.string().optional(),
    ChannelMetadata: zod_1.z.string().optional(),
    ApiVersion: zod_1.z.string().optional(),
    SmsSid: zod_1.z.string().optional(),
});
exports.WhatsAppConfigSchema = zod_1.z.object({
    phoneNumber: zod_1.z
        .string()
        .min(1)
        .refine((val) => phoneNumberRegex.test(val.replace('whatsapp:', '')), 'Invalid phone number format'),
    isActive: zod_1.z.boolean().optional().default(true),
});
//# sourceMappingURL=whatsapp.schema.js.map