export interface ConversationContext {
    serviceId?: string;
    serviceName?: string;
    date?: string;
    time?: string;
    name?: string;
    email?: string;
    phone?: string;
    language?: 'Albanian' | 'English';
    availableSlots?: string[];
    attemptCount?: number;
    lastInvalidInput?: string;
}
type ConversationState = 'GREETING' | 'CONVERSING' | 'COMPLETED';
export declare function getOrCreateConversation(userPhone: string, businessId: string): Promise<{
    id: string;
    createdAt: Date;
    businessId: string;
    whatsappPhone: string;
    state: string;
    context: import("@prisma/client/runtime/library").JsonValue | null;
    lastMessageAt: Date;
}>;
export declare function getMessageHistory(conversationId: string): Promise<{
    role: "user" | "assistant" | "system";
    content: string;
}[]>;
export declare function saveMessage(conversationId: string, role: 'user' | 'assistant' | 'system', content: string): Promise<{
    id: string;
    createdAt: Date;
    role: string;
    conversationId: string;
    content: string;
}>;
export declare function updateConversationState(conversationId: string, state: ConversationState, context: ConversationContext): Promise<{
    id: string;
    createdAt: Date;
    businessId: string;
    whatsappPhone: string;
    state: string;
    context: import("@prisma/client/runtime/library").JsonValue | null;
    lastMessageAt: Date;
}>;
export declare function processConversationAI(userPhone: string, businessId: string, message: string): Promise<string>;
export declare function cleanupStaleConversations(): Promise<import(".prisma/client").Prisma.BatchPayload>;
export {};
//# sourceMappingURL=conversation-ai.service.d.ts.map