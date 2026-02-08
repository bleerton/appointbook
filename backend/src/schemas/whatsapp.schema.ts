import { z } from 'zod';

// E.164 phone number format validation (e.g., +14155238886 or whatsapp:+14155238886)
const phoneNumberRegex = /^(\+)?[1-9]\d{1,14}$/;

export const WhatsAppWebhookSchema = z.object({
  From: z
    .string()
    .min(1)
    .refine(
      (val) => {
        const phone = val.replace('whatsapp:', '');
        return phoneNumberRegex.test(phone);
      },
      'Invalid From phone number format'
    ),
  To: z
    .string()
    .min(1)
    .refine(
      (val) => {
        const phone = val.replace('whatsapp:', '');
        return phoneNumberRegex.test(phone);
      },
      'Invalid To phone number format'
    ),
  Body: z
    .string()
    .min(1, 'Message body cannot be empty')
    .max(4096, 'Message body cannot exceed 4096 characters'),
  // Optional fields that may be included in webhook
  MessageSid: z.string().optional(),
  SmsMessageSid: z.string().optional(),
  AccountSid: z.string().optional(),
  MessageType: z.string().optional(),
  ProfileName: z.string().optional(),
  WaId: z.string().optional(),
  NumMedia: z.string().optional(),
  NumSegments: z.string().optional(),
  ReferralNumMedia: z.string().optional(),
  SmsStatus: z.string().optional(),
  ChannelMetadata: z.string().optional(),
  ApiVersion: z.string().optional(),
  SmsSid: z.string().optional(),
});

export type WhatsAppWebhookPayload = z.infer<typeof WhatsAppWebhookSchema>;

export const WhatsAppConfigSchema = z.object({
  phoneNumber: z
    .string()
    .min(1)
    .refine(
      (val) => phoneNumberRegex.test(val.replace('whatsapp:', '')),
      'Invalid phone number format'
    ),
  isActive: z.boolean().optional().default(true),
});

export type WhatsAppConfigPayload = z.infer<typeof WhatsAppConfigSchema>;
