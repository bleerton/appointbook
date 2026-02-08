import { z } from 'zod';
export declare const WhatsAppWebhookSchema: z.ZodObject<{
    From: z.ZodEffects<z.ZodString, string, string>;
    To: z.ZodEffects<z.ZodString, string, string>;
    Body: z.ZodString;
    MessageSid: z.ZodOptional<z.ZodString>;
    SmsMessageSid: z.ZodOptional<z.ZodString>;
    AccountSid: z.ZodOptional<z.ZodString>;
    MessageType: z.ZodOptional<z.ZodString>;
    ProfileName: z.ZodOptional<z.ZodString>;
    WaId: z.ZodOptional<z.ZodString>;
    NumMedia: z.ZodOptional<z.ZodString>;
    NumSegments: z.ZodOptional<z.ZodString>;
    ReferralNumMedia: z.ZodOptional<z.ZodString>;
    SmsStatus: z.ZodOptional<z.ZodString>;
    ChannelMetadata: z.ZodOptional<z.ZodString>;
    ApiVersion: z.ZodOptional<z.ZodString>;
    SmsSid: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    From: string;
    To: string;
    Body: string;
    MessageSid?: string | undefined;
    SmsMessageSid?: string | undefined;
    AccountSid?: string | undefined;
    MessageType?: string | undefined;
    ProfileName?: string | undefined;
    WaId?: string | undefined;
    NumMedia?: string | undefined;
    NumSegments?: string | undefined;
    ReferralNumMedia?: string | undefined;
    SmsStatus?: string | undefined;
    ChannelMetadata?: string | undefined;
    ApiVersion?: string | undefined;
    SmsSid?: string | undefined;
}, {
    From: string;
    To: string;
    Body: string;
    MessageSid?: string | undefined;
    SmsMessageSid?: string | undefined;
    AccountSid?: string | undefined;
    MessageType?: string | undefined;
    ProfileName?: string | undefined;
    WaId?: string | undefined;
    NumMedia?: string | undefined;
    NumSegments?: string | undefined;
    ReferralNumMedia?: string | undefined;
    SmsStatus?: string | undefined;
    ChannelMetadata?: string | undefined;
    ApiVersion?: string | undefined;
    SmsSid?: string | undefined;
}>;
export type WhatsAppWebhookPayload = z.infer<typeof WhatsAppWebhookSchema>;
export declare const WhatsAppConfigSchema: z.ZodObject<{
    phoneNumber: z.ZodEffects<z.ZodString, string, string>;
    isActive: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    isActive: boolean;
    phoneNumber: string;
}, {
    phoneNumber: string;
    isActive?: boolean | undefined;
}>;
export type WhatsAppConfigPayload = z.infer<typeof WhatsAppConfigSchema>;
//# sourceMappingURL=whatsapp.schema.d.ts.map