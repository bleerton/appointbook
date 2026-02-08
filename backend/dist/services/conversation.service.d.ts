export interface ConversationContext {
    serviceId?: string;
    serviceName?: string;
    date?: string;
    time?: string;
    name?: string;
    email?: string;
    emailProvided?: boolean;
    availableSlots?: string[];
    attemptCount?: number;
    lastInvalidInput?: string;
}
type ConversationState = 'GREETING' | 'ASKING_SERVICE' | 'ASKING_DATE' | 'ASKING_TIME' | 'ASKING_NAME' | 'ASKING_EMAIL' | 'CONFIRMING' | 'COMPLETED';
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
export declare function resetConversation(conversationId: string): Promise<{
    id: string;
    createdAt: Date;
    businessId: string;
    whatsappPhone: string;
    state: string;
    context: import("@prisma/client/runtime/library").JsonValue | null;
    lastMessageAt: Date;
}>;
export declare function processConversation(userPhone: string, businessId: string, message: string): Promise<string>;
export declare function cleanupStaleConversations(): Promise<import(".prisma/client").Prisma.BatchPayload>;
export {};
//# sourceMappingURL=conversation.service.d.ts.map