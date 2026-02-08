"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runConversationCleanup = runConversationCleanup;
exports.scheduleConversationCleanup = scheduleConversationCleanup;
const conversation_service_js_1 = require("../services/conversation.service.js");
/**
 * Cleanup job for stale WhatsApp conversations
 * Resets conversations that have been inactive for 24+ hours
 * Can be scheduled with node-cron or similar
 */
async function runConversationCleanup() {
    try {
        console.log('[WhatsApp] Running conversation cleanup job...');
        const result = await (0, conversation_service_js_1.cleanupStaleConversations)();
        console.log(`[WhatsApp] Cleanup complete. Reset ${result.count} stale conversations.`);
        return result;
    }
    catch (error) {
        console.error('[WhatsApp] Error during conversation cleanup:', error);
        throw error;
    }
}
/**
 * Schedule the cleanup job to run periodically
 * Example: every 6 hours
 */
function scheduleConversationCleanup() {
    // Only schedule if node-cron is available
    try {
        const cron = require('node-cron');
        // Run cleanup every 6 hours
        cron.schedule('0 */6 * * *', async () => {
            await runConversationCleanup();
        });
        console.log('[WhatsApp] Conversation cleanup job scheduled (every 6 hours)');
    }
    catch (error) {
        console.warn('[WhatsApp] node-cron not available, skipping scheduled cleanup');
    }
}
//# sourceMappingURL=conversation-cleanup.js.map