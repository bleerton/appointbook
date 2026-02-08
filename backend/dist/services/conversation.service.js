"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOrCreateConversation = getOrCreateConversation;
exports.getMessageHistory = getMessageHistory;
exports.saveMessage = saveMessage;
exports.updateConversationState = updateConversationState;
exports.resetConversation = resetConversation;
exports.processConversation = processConversation;
exports.cleanupStaleConversations = cleanupStaleConversations;
const openaiService = __importStar(require("./openai.service.js"));
const appointmentService = __importStar(require("./appointment.service.js"));
const slotService = __importStar(require("./slot.service.js"));
const date_parser_js_1 = require("../utils/date-parser.js");
const prisma_js_1 = require("../lib/prisma.js");
async function getOrCreateConversation(userPhone, businessId) {
    const normalized = normalizePhone(userPhone);
    // Use upsert to atomically get or create conversation
    // This prevents race conditions where two concurrent requests could create duplicates
    const conversation = await prisma_js_1.prisma.whatsAppConversation.upsert({
        where: {
            whatsappPhone_businessId: {
                whatsappPhone: normalized,
                businessId
            }
        },
        update: {
            lastMessageAt: new Date()
        },
        create: {
            whatsappPhone: normalized,
            businessId,
            state: 'GREETING'
        }
    });
    return conversation;
}
async function getMessageHistory(conversationId) {
    const messages = await prisma_js_1.prisma.whatsAppMessage.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'asc' },
        take: 20 // Keep last 20 messages for context
    });
    return messages.map(m => ({
        role: m.role,
        content: m.content
    }));
}
async function saveMessage(conversationId, role, content) {
    return await prisma_js_1.prisma.whatsAppMessage.create({
        data: {
            conversationId,
            role,
            content
        }
    });
}
async function updateConversationState(conversationId, state, context) {
    return await prisma_js_1.prisma.whatsAppConversation.update({
        where: { id: conversationId },
        data: {
            state,
            context: context,
            lastMessageAt: new Date()
        }
    });
}
async function resetConversation(conversationId) {
    return await prisma_js_1.prisma.whatsAppConversation.update({
        where: { id: conversationId },
        data: {
            state: 'GREETING',
            context: {},
            lastMessageAt: new Date()
        }
    });
}
async function processConversation(userPhone, businessId, message) {
    try {
        // 1. Get or create conversation
        const conversation = await getOrCreateConversation(userPhone, businessId);
        // 2. Save user message
        await saveMessage(conversation.id, 'user', message);
        // 3. Get message history for context
        const history = await getMessageHistory(conversation.id);
        // 4. Get business data
        const business = await prisma_js_1.prisma.business.findUniqueOrThrow({
            where: { id: businessId },
            include: { services: { where: { active: true } } }
        });
        // 5. Extract intent from message
        const { intent, entities, confidence, language } = await openaiService.extractIntent(message, history, business.name);
        if (process.env.NODE_ENV === 'development') {
            console.log(`[INTENT] Intent detected: ${intent} (confidence: ${confidence})`);
        }
        // 6. Handle based on intent and current state
        let response;
        let newState = conversation.state;
        let currentContext = (conversation.context || {});
        if (intent === 'BOOK_APPOINTMENT' || conversation.state === 'ASKING_SERVICE' || conversation.state === 'ASKING_DATE' || conversation.state === 'ASKING_TIME' || conversation.state === 'ASKING_NAME' || conversation.state === 'ASKING_EMAIL' || conversation.state === 'CONFIRMING') {
            ({ response, newState, context: currentContext } = await handleBookingFlow(conversation, currentContext, entities, message, business, intent));
        }
        else if (intent === 'VIEW_APPOINTMENTS') {
            response = await handleViewAppointments(userPhone, businessId);
        }
        else if (intent === 'CANCEL_APPOINTMENT') {
            response = await handleCancellation(userPhone, businessId, entities);
        }
        else if (intent === 'RESCHEDULE_APPOINTMENT') {
            response = await handleReschedule(userPhone, businessId, entities, message);
        }
        else if (intent === 'ASK_SERVICES') {
            response = openaiService.formatServiceList(business.services);
            newState = 'ASKING_SERVICE';
        }
        else if (intent === 'HELP') {
            response = `Hi! I can help you:\n1. Book an appointment\n2. View your appointments\n3. Cancel or reschedule\n\nWhat would you like to do?`;
        }
        else {
            // For unknown intents, generate a friendly response
            response = await openaiService.generateResponse(intent, currentContext, business.name, business.services);
        }
        // 7. Update conversation state
        await updateConversationState(conversation.id, newState, currentContext);
        // 8. Save assistant message
        await saveMessage(conversation.id, 'assistant', response);
        return response;
    }
    catch (error) {
        console.error('Error processing conversation:', error);
        return "Sorry, something went wrong. Please try again.";
    }
}
async function handleBookingFlow(conversation, context, entities, userMessage, business, intent) {
    let updatedContext = mergeContext(context, entities);
    // Validate and clean context: remove past dates
    if (updatedContext.date) {
        if (!(0, date_parser_js_1.isValidDateFormat)(updatedContext.date)) {
            updatedContext = { ...updatedContext, date: undefined, time: undefined, availableSlots: undefined };
        }
    }
    // Step 1: Get service
    if (!updatedContext.serviceId) {
        // Try to match service from message
        const serviceMatch = business.services.find((s) => userMessage.toLowerCase().includes(s.name.toLowerCase()) ||
            userMessage.toLowerCase() === s.name.toLowerCase());
        if (serviceMatch) {
            updatedContext.serviceId = serviceMatch.id;
            updatedContext.serviceName = serviceMatch.name;
        }
        else if (business.services.length === 1) {
            // Only one service available
            updatedContext.serviceId = business.services[0].id;
            updatedContext.serviceName = business.services[0].name;
        }
        else {
            // Ask for service
            return {
                response: openaiService.formatServiceList(business.services),
                newState: 'ASKING_SERVICE',
                context: updatedContext
            };
        }
    }
    // Step 2: Get date
    if (!updatedContext.date) {
        const dateAndTime = (0, date_parser_js_1.parseNaturalLanguageDateAndTime)(userMessage);
        if (dateAndTime.date && (0, date_parser_js_1.isValidDateFormat)(dateAndTime.date)) {
            updatedContext.date = dateAndTime.date;
            if (dateAndTime.time && (0, date_parser_js_1.isValidTimeFormat)(dateAndTime.time)) {
                updatedContext.time = dateAndTime.time;
            }
        }
        if (!updatedContext.date) {
            return {
                response: "When would you like to come? (e.g., tomorrow, next Monday, Jan 15)",
                newState: 'ASKING_DATE',
                context: updatedContext
            };
        }
    }
    // Step 3: Get available slots
    if (!updatedContext.availableSlots) {
        try {
            const slots = await slotService.getAvailableSlots({
                date: updatedContext.date,
                serviceId: updatedContext.serviceId,
                days: 1
            }, business.id);
            if (slots.length === 0 || !slots[0].slots || slots[0].slots.length === 0) {
                return {
                    response: "Sorry, no available slots on that date. Would you like to try another day?",
                    newState: 'ASKING_DATE',
                    context: { ...updatedContext, availableSlots: [] }
                };
            }
            const availableTimes = slots[0].slots
                .filter((s) => s.available)
                .map((s) => s.time);
            updatedContext.availableSlots = availableTimes;
        }
        catch (error) {
            console.error('Error fetching slots:', error);
            return {
                response: "Sorry, I couldn't check availability. Please try again.",
                newState: 'ASKING_TIME',
                context: updatedContext
            };
        }
    }
    // Step 4: Get time
    if (!updatedContext.time) {
        // Try to match time from message
        const timeMatch = updatedContext.availableSlots?.find(slot => userMessage.includes(slot));
        if (timeMatch) {
            updatedContext.time = timeMatch;
        }
        else {
            return {
                response: openaiService.formatAvailableSlotsMessage(updatedContext.availableSlots || [], updatedContext.date),
                newState: 'ASKING_TIME',
                context: updatedContext
            };
        }
    }
    // Step 5: Get name
    if (!updatedContext.name) {
        if (entities.name) {
            updatedContext.name = entities.name;
        }
        else {
            return {
                response: "Great! What's your name?",
                newState: 'ASKING_NAME',
                context: updatedContext
            };
        }
    }
    // Step 6: Get email (optional)
    if (updatedContext.emailProvided === undefined && conversation.state !== 'CONFIRMING') {
        if (userMessage.toLowerCase().includes('skip') || userMessage.toLowerCase() === 'no') {
            updatedContext.emailProvided = false;
        }
        else if (entities.email) {
            updatedContext.email = entities.email;
            updatedContext.emailProvided = true;
        }
        else if (conversation.state === 'ASKING_NAME') {
            return {
                response: "What's your email? (or reply 'skip')",
                newState: 'ASKING_EMAIL',
                context: updatedContext
            };
        }
    }
    // Step 7: Confirm booking
    if (conversation.state !== 'CONFIRMING') {
        const service = business.services.find((s) => s.id === updatedContext.serviceId);
        return {
            response: openaiService.formatConfirmationMessage(updatedContext, service?.name || 'Service', business.name),
            newState: 'CONFIRMING',
            context: updatedContext
        };
    }
    // Step 8: Final confirmation
    if (userMessage.toLowerCase() === 'confirm' || userMessage.toLowerCase().includes('yes') || userMessage.toLowerCase().includes('correct')) {
        try {
            // Verify all required data is present before booking
            if (!updatedContext.name || !updatedContext.serviceId || !updatedContext.date || !updatedContext.time) {
                console.error('Missing required booking data:', {
                    name: !!updatedContext.name,
                    serviceId: !!updatedContext.serviceId,
                    date: !!updatedContext.date,
                    time: !!updatedContext.time
                });
                return {
                    response: "Sorry, something went wrong. Please start over.",
                    newState: 'GREETING',
                    context: {}
                };
            }
            const appointment = await appointmentService.bookAppointment({
                phone: conversation.whatsappPhone,
                name: updatedContext.name,
                email: updatedContext.emailProvided ? updatedContext.email : undefined,
                serviceId: updatedContext.serviceId,
                date: updatedContext.date,
                startTime: updatedContext.time,
                notes: 'Booked via WhatsApp'
            }, business.id);
            const service = business.services.find((s) => s.id === updatedContext.serviceId);
            await resetConversation(conversation.id);
            return {
                response: openaiService.formatSuccessMessage(updatedContext.date, updatedContext.time, service?.name || 'Service'),
                newState: 'COMPLETED',
                context: updatedContext
            };
        }
        catch (error) {
            console.error('Error creating appointment:', error);
            return {
                response: "Sorry, I couldn't complete your booking. Please try again.",
                newState: 'CONFIRMING',
                context: updatedContext
            };
        }
    }
    else if (userMessage.toLowerCase() === 'change' || userMessage.toLowerCase().includes('no')) {
        // Reset and start over
        return {
            response: "No problem! Let's start over. What service would you like?",
            newState: 'ASKING_SERVICE',
            context: { name: updatedContext.name, email: updatedContext.email }
        };
    }
    else {
        // Clarify confirmation
        return {
            response: "Please reply 'confirm' to book or 'change' to modify.",
            newState: 'CONFIRMING',
            context: updatedContext
        };
    }
}
async function handleViewAppointments(userPhone, businessId) {
    try {
        const normalized = normalizePhone(userPhone);
        const appointments = await appointmentService.getClientAppointments(normalized, businessId);
        if (appointments.length === 0) {
            return "You don't have any appointments yet. Would you like to book one?";
        }
        const lines = ['Your appointments:'];
        for (const apt of appointments) {
            if (apt.status !== 'CANCELLED') {
                const dateStr = new Date(apt.date).toLocaleDateString('en-US');
                lines.push(`📅 ${dateStr} at ${apt.startTime} - ${apt.service.name} (${apt.status})`);
            }
        }
        lines.push("\nReply 'cancel' with the date to cancel, or 'reschedule' to reschedule.");
        return lines.join('\n');
    }
    catch (error) {
        console.error('Error fetching appointments:', error);
        return "Sorry, I couldn't retrieve your appointments. Please try again.";
    }
}
async function handleCancellation(userPhone, businessId, entities) {
    try {
        const normalized = normalizePhone(userPhone);
        const appointments = await appointmentService.getClientAppointments(normalized, businessId);
        if (appointments.length === 0) {
            return "You don't have any appointments to cancel.";
        }
        // Find appointment to cancel (first upcoming)
        const appointmentToCancel = appointments.find(a => a.status !== 'CANCELLED');
        if (!appointmentToCancel) {
            return "You don't have any active appointments to cancel.";
        }
        await appointmentService.cancelClientAppointment(normalized, appointmentToCancel.id, businessId);
        return `✅ Appointment cancelled. We hope to see you again soon!`;
    }
    catch (error) {
        console.error('Error cancelling appointment:', error);
        return "Sorry, I couldn't cancel your appointment. Please try again.";
    }
}
async function handleReschedule(userPhone, businessId, entities, message) {
    try {
        const normalized = normalizePhone(userPhone);
        const appointments = await appointmentService.getClientAppointments(normalized, businessId);
        if (appointments.length === 0) {
            return "You don't have any appointments to reschedule.";
        }
        const appointmentToReschedule = appointments.find(a => a.status !== 'CANCELLED');
        if (!appointmentToReschedule) {
            return "You don't have any active appointments to reschedule.";
        }
        const dateAndTime = (0, date_parser_js_1.parseNaturalLanguageDateAndTime)(message);
        if (!dateAndTime.date || !dateAndTime.time) {
            return "When would you like to reschedule? (e.g., tomorrow at 2pm, next Monday at 10am)";
        }
        await appointmentService.rescheduleClientAppointment(normalized, appointmentToReschedule.id, dateAndTime.date, dateAndTime.time, businessId);
        return `✅ Appointment rescheduled to ${dateAndTime.date} at ${dateAndTime.time}!`;
    }
    catch (error) {
        console.error('Error rescheduling appointment:', error);
        return "Sorry, I couldn't reschedule your appointment. Please try again.";
    }
}
function mergeContext(current, entities) {
    return {
        ...current,
        ...(entities.serviceId && { serviceId: entities.serviceId }),
        ...(entities.service && !current.serviceName && { serviceName: entities.service }),
        ...(entities.date && { date: entities.date }),
        ...(entities.time && { time: entities.time }),
        ...(entities.name && !current.name && { name: entities.name }),
        ...(entities.email && !current.email && { email: entities.email })
    };
}
function normalizePhone(phone) {
    // Remove any non-digit characters except leading +
    let normalized = phone.replace(/[^\d+]/g, '');
    // Ensure it starts with +
    if (!normalized.startsWith('+')) {
        normalized = '+' + normalized;
    }
    return normalized;
}
async function cleanupStaleConversations() {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - 24);
    const result = await prisma_js_1.prisma.whatsAppConversation.updateMany({
        where: {
            lastMessageAt: { lt: cutoff },
            state: { not: 'COMPLETED' }
        },
        data: {
            state: 'GREETING',
            context: {}
        }
    });
    return result;
}
//# sourceMappingURL=conversation.service.js.map