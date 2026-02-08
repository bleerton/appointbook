import OpenAI from 'openai';
declare function getOpenAIClient(): OpenAI;
export { getOpenAIClient };
export type Intent = 'GREETING' | 'BOOK_APPOINTMENT' | 'VIEW_APPOINTMENTS' | 'CANCEL_APPOINTMENT' | 'RESCHEDULE_APPOINTMENT' | 'ASK_SERVICES' | 'ASK_AVAILABILITY' | 'PROVIDE_NAME' | 'PROVIDE_TIME' | 'CONFIRM_BOOKING' | 'HELP' | 'UNKNOWN';
export type Language = 'Albanian' | 'English';
export interface ExtractedEntity {
    service?: string;
    serviceId?: string;
    date?: string;
    time?: string;
    name?: string;
    email?: string;
    appointmentId?: string;
}
export interface IntentResult {
    intent: Intent;
    entities: ExtractedEntity;
    confidence: number;
    language: Language;
    reasoning?: string;
}
export declare function extractIntent(message: string, conversationHistory: any[], businessName?: string): Promise<IntentResult>;
export declare function generateResponse(intent: string, context: any, businessName: string, services: any[], language?: Language): Promise<string>;
export declare function formatServiceList(services: any[], language?: Language): string;
export declare function formatAvailableSlotsMessage(slots: any[], date: string, language?: Language): string;
export declare function formatConfirmationMessage(context: any, serviceName: string, businessName: string, language?: Language): string;
export declare function formatSuccessMessage(appointmentDate: string, appointmentTime: string, serviceName: string, language?: Language): string;
//# sourceMappingURL=openai.service.d.ts.map