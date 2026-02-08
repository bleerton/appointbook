/**
 * Cleanup job for stale WhatsApp conversations
 * Resets conversations that have been inactive for 24+ hours
 * Can be scheduled with node-cron or similar
 */
export declare function runConversationCleanup(): Promise<import(".prisma/client").Prisma.BatchPayload>;
/**
 * Schedule the cleanup job to run periodically
 * Example: every 6 hours
 */
export declare function scheduleConversationCleanup(): void;
//# sourceMappingURL=conversation-cleanup.d.ts.map