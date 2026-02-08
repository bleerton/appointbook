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
exports.processConversationAI = processConversationAI;
exports.cleanupStaleConversations = cleanupStaleConversations;
const openaiService = __importStar(require("./openai.service.js"));
const prisma_js_1 = require("../lib/prisma.js");
const appointmentService = __importStar(require("./appointment.service.js"));
const date_parser_js_1 = require("../utils/date-parser.js");
async function getOrCreateConversation(userPhone, businessId) {
    const normalized = normalizePhone(userPhone);
    let conversation = await prisma_js_1.prisma.whatsAppConversation.findUnique({
        where: {
            whatsappPhone_businessId: {
                whatsappPhone: normalized,
                businessId
            }
        }
    });
    if (!conversation) {
        conversation = await prisma_js_1.prisma.whatsAppConversation.create({
            data: {
                whatsappPhone: normalized,
                businessId,
                state: 'GREETING'
            }
        });
    }
    return conversation;
}
async function getMessageHistory(conversationId) {
    const messages = await prisma_js_1.prisma.whatsAppMessage.findMany({
        where: { conversationId },
        orderBy: { createdAt: 'asc' },
        take: 20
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
async function processConversationAI(userPhone, businessId, message) {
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
        // 5. Detect language and intent
        let currentContext = (conversation.context || {});
        const { language: detectedLanguage, intent, entities } = await openaiService.extractIntent(message, history, business.name);
        // Use stored language if available, otherwise use detected
        const language = currentContext.language || detectedLanguage;
        console.log(`[AI-CONVERSATION] Language: ${language}, Intent: ${intent}`);
        // 6. Update context with phone and language
        currentContext.phone = normalizePhone(userPhone);
        currentContext.language = language;
        // 7. Determine what information we need to collect
        const neededInfo = determineNeededInfo(currentContext, intent, entities);
        // 8. Generate AI response
        const response = await generateAIResponse(business, currentContext, neededInfo, message, language, history);
        // 9. Extract any new information from the message
        currentContext = extractAndUpdateContext(currentContext, message, entities, business.services);
        // 10. Update conversation state
        const newState = neededInfo.length === 0 && currentContext.serviceId && currentContext.date && currentContext.time && currentContext.name ? 'COMPLETED' : 'CONVERSING';
        await updateConversationState(conversation.id, newState, currentContext);
        // 11. Save assistant message
        await saveMessage(conversation.id, 'assistant', response);
        // 12. If booking is complete, create appointment
        if (newState === 'COMPLETED' && shouldCreateAppointment(currentContext)) {
            try {
                await appointmentService.bookAppointment({
                    phone: currentContext.phone,
                    name: currentContext.name,
                    email: currentContext.email || undefined,
                    serviceId: currentContext.serviceId,
                    date: currentContext.date,
                    startTime: currentContext.time,
                    notes: 'Booked via WhatsApp'
                }, businessId);
                // Reset for next conversation
                await updateConversationState(conversation.id, 'GREETING', {});
            }
            catch (error) {
                console.error('Error creating appointment:', error);
            }
        }
        return response;
    }
    catch (error) {
        console.error('Error in AI conversation:', error);
        return "Më vjen keq, ndodhi një gabim. Ju lutem provoni përsëri.";
    }
}
function determineNeededInfo(context, intent, entities) {
    const needed = [];
    // Check what information we still need
    if (!context.serviceId) {
        if (!entities.service)
            needed.push('service');
    }
    if (!context.date) {
        if (!entities.date)
            needed.push('date');
    }
    if (!context.time) {
        if (!entities.time)
            needed.push('time');
    }
    if (!context.name) {
        if (!entities.name)
            needed.push('name');
    }
    // Email is optional - only ask if we don't know yet
    // If they skip it, it's ok
    return needed;
}
function extractAndUpdateContext(context, message, entities, services) {
    let updated = { ...context };
    // Check for email skip keywords
    const skipKeywords = ['preje', 'skip', 'no', 'jo', 'nuk', 'më pas', 'nuk e jam i sigurt'];
    const isSkippingEmail = skipKeywords.some(k => message.toLowerCase().includes(k));
    // Extract service if mentioned
    if (!updated.serviceId && entities.service) {
        const serviceMatch = services.find(s => s.name.toLowerCase().includes(entities.service.toLowerCase()) ||
            message.toLowerCase().includes(s.name.toLowerCase()));
        if (serviceMatch) {
            updated.serviceId = serviceMatch.id;
            updated.serviceName = serviceMatch.name;
        }
    }
    // Extract date if mentioned
    if (!updated.date && entities.date) {
        if ((0, date_parser_js_1.isValidDateFormat)(entities.date)) {
            updated.date = entities.date;
        }
    }
    else if (!updated.date) {
        const parsed = (0, date_parser_js_1.parseNaturalLanguageDateAndTime)(message);
        if (parsed.date && (0, date_parser_js_1.isValidDateFormat)(parsed.date)) {
            updated.date = parsed.date;
        }
    }
    // Extract time if mentioned
    if (!updated.time && entities.time) {
        if ((0, date_parser_js_1.isValidTimeFormat)(entities.time)) {
            updated.time = entities.time;
        }
    }
    else if (!updated.time) {
        const parsed = (0, date_parser_js_1.parseNaturalLanguageDateAndTime)(message);
        if (parsed.time && (0, date_parser_js_1.isValidTimeFormat)(parsed.time)) {
            updated.time = parsed.time;
        }
    }
    // Extract name if mentioned
    if (!updated.name && entities.name) {
        updated.name = entities.name;
    }
    // Handle email
    if (!updated.email) {
        if (isSkippingEmail) {
            updated.email = ''; // Mark as skipped
        }
        else if (entities.email) {
            updated.email = entities.email;
        }
        else if (message.includes('@')) {
            // Try to extract email from message if it contains @ symbol
            const emailMatch = message.match(/[\w\.-]+@[\w\.-]+\.\w+/);
            if (emailMatch) {
                updated.email = emailMatch[0];
            }
        }
    }
    return updated;
}
async function generateAIResponse(business, context, neededInfo, userMessage, language, conversationHistory) {
    const systemPrompt = language === 'Albanian'
        ? `Ti je një asistent i miqësishëm dhe profesional për ${business.name} që ofron ${business.services.map((s) => s.name).join(', ')}.

INSTRUKSIONE:
1. Përgjigje VETËM në SHQIP, gjithmonë
2. Bëj përgjigjet NATYRORE, si një bisedë normale me mik
3. Përgjigjet të shkurta (1-2 rreshta maksimum)
4. Nëse duhet të marri informacion, kërkoi NJË herë, jo më shumë
5. Mos përsërit pyetje nëse përdoruesi ka dhënë përgjigje
6. Qofsh ngrohtë, mirëpritës, dhe natyral
7. Mos përdor emoji tepër shumë
8. Nëse përdoruesi thotë "po" ose "në rregull" pas konfirmimi, krijo termin
9. Bëj përgjigje si qofsh duke folur me shokun

KONTEKSTI AKTUAL:
- Shërbimi i zgjedhur: ${context.serviceName || 'Nuk është zgjedhur'}
- Data: ${context.date || 'Nuk është zgjedhur'}
- Ora: ${context.time || 'Nuk është zgjedhur'}
- Emri: ${context.name || 'Nuk është marrë'}
- Email: ${context.email || 'Nuk është dhënë'}
- Ka nevojë: ${neededInfo.join(', ') || 'Të gjitha info janë marrë'}

Gjenero përgjigjen natyrore. Vetëm përgjigja, pa JSON, pa markup.`
        : `You are a friendly and professional assistant for ${business.name} offering ${business.services.map((s) => s.name).join(', ')}.

INSTRUCTIONS:
1. Reply ONLY in English always
2. Make responses NATURAL, like talking with a friend
3. Keep responses SHORT (1-2 lines max)
4. Ask for one piece of information at a time
5. Don't repeat questions if user already answered
6. Be warm, welcoming, and natural
7. Don't use too many emojis
8. If user says "yes" or "confirm", create the appointment
9. Sound like you're chatting with a friend

CURRENT CONTEXT:
- Selected Service: ${context.serviceName || 'Not selected'}
- Date: ${context.date || 'Not selected'}
- Time: ${context.time || 'Not selected'}
- Name: ${context.name || 'Not provided'}
- Email: ${context.email || 'Not provided'}
- Needs: ${neededInfo.join(', ') || 'All info collected'}

Generate ONLY the natural response. No JSON, no markup.`;
    try {
        const OpenAI = (await import('openai')).default;
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
        const response = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                ...conversationHistory,
                { role: 'user', content: userMessage }
            ],
            temperature: 0.7,
            max_tokens: 200,
        });
        return response.choices[0].message.content || (language === 'Albanian' ? 'Po si mund t\'ju ndihmoj?' : 'How can I help?');
    }
    catch (error) {
        console.error('Error generating AI response:', error);
        return language === 'Albanian' ? 'Më vjen keq, nuk mund të përgjigje në këtë moment.' : 'Sorry, I couldn\'t generate a response right now.';
    }
}
function shouldCreateAppointment(context) {
    return !!(context.serviceId && context.date && context.time && context.name && context.phone);
}
function normalizePhone(phone) {
    let normalized = phone.replace(/[^\d+]/g, '');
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
//# sourceMappingURL=conversation-ai.service.js.map