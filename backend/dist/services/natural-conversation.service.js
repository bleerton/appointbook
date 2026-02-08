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
exports.processNaturalConversation = processNaturalConversation;
const openaiService = __importStar(require("./openai.service.js"));
const prisma_js_1 = require("../lib/prisma.js");
async function getOrCreateConversation(userPhone, businessId) {
    const normalized = normalizePhone(userPhone);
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
function normalizePhone(phone) {
    return phone.replace('whatsapp:', '').replace(/\D/g, '');
}
function mergeContext(existing, extracted) {
    const context = existing || {};
    if (extracted.serviceId)
        context.serviceId = extracted.serviceId;
    if (extracted.serviceName)
        context.serviceName = extracted.serviceName;
    if (extracted.date)
        context.date = extracted.date;
    if (extracted.time)
        context.time = extracted.time;
    if (extracted.name)
        context.name = extracted.name;
    if (extracted.email)
        context.email = extracted.email;
    return context;
}
/**
 * Main conversation processor - uses AI for ALL responses, not templates
 */
async function processNaturalConversation(userPhone, businessId, message) {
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
        // 5. Extract intent and entities using AI
        const { intent, entities, language } = await openaiService.extractIntent(message, history, business.name);
        // 6. Update context
        let updatedContext = mergeContext(conversation.context || {}, entities);
        // 7. Generate AI response with business context
        const aiResponse = await generateNaturalResponse(userPhone, conversation.id, message, intent, updatedContext, business, history, language);
        // 8. Update conversation state based on intent
        let newState = conversation.state;
        if (intent === 'BOOK_APPOINTMENT') {
            newState = 'ASKING_SERVICE';
            if (entities.serviceId)
                newState = 'ASKING_DATE';
            if (entities.date)
                newState = 'ASKING_TIME';
            if (entities.time)
                newState = 'ASKING_NAME';
            if (entities.name)
                newState = 'ASKING_EMAIL';
        }
        // Check if we have all required info
        if (updatedContext.serviceId && updatedContext.date && updatedContext.time && updatedContext.name) {
            newState = 'CONFIRMING';
            // If they already confirmed
            if (message.toLowerCase().includes('confirm') || message.toLowerCase().includes('yes')) {
                newState = 'COMPLETED';
            }
        }
        // 9. Save assistant response
        await saveMessage(conversation.id, 'assistant', aiResponse);
        // 10. Update state
        await updateConversationState(conversation.id, newState, updatedContext);
        return aiResponse;
    }
    catch (error) {
        console.error('Error processing conversation:', error);
        return "I'm sorry, I encountered an issue. Please try again.";
    }
}
/**
 * Generate natural AI response based on context, not templates
 */
async function generateNaturalResponse(userPhone, conversationId, userMessage, intent, context, business, history, language) {
    const client = openaiService.getOpenAIClient?.();
    if (!client) {
        throw new Error('OpenAI client not initialized');
    }
    // Build context about what we know
    const knownInfo = [];
    if (context.serviceId) {
        const service = business.services.find((s) => s.id === context.serviceId);
        knownInfo.push(`Service: ${service?.name || 'Unknown'}`);
    }
    if (context.date)
        knownInfo.push(`Date: ${context.date}`);
    if (context.time)
        knownInfo.push(`Time: ${context.time}`);
    if (context.name)
        knownInfo.push(`Name: ${context.name}`);
    if (context.email)
        knownInfo.push(`Email: ${context.email}`);
    const systemPrompt = language === 'Albanian' ? `Ti je një asistent i miqësishëm për ${business.name} që ndihmon me rezervimet e termave.

RREGULLA KRITIKE:
1. Përgjigje GJITHMONË në SHQIP
2. Përgjigjet NATYRORE, të shkurta dhe miqësore (1-2 rreshta maksimum)
3. Mos ki ton robotik - fol si njerëz i vërtetë
4. Kjo nuk është forme, është bisedim natyral
5. Pyet pyetje të një në të njëjtën kohë
6. Nëse përdoruesi përshëndet, përshëndet mbrapsht natyralisht

INFO AKTUALE:
${knownInfo.length > 0 ? knownInfo.join('\n') : 'Nuk dimë asgjë ende për përdoruesin'}

QËLLIMI: ${intent}

Shërbime të disponueshme:
${business.services.map((s) => `- ${s.name} (${s.duration} min)`).join('\n')}

Gjenero përgjigje NATYRORE të arkesuar bazuar në bisedën e mëparshme dhe informacionin përpara.`
        : `You are a friendly appointment booking assistant for ${business.name}.

CRITICAL RULES:
1. Always respond naturally and conversationally (max 1-2 sentences)
2. Don't be robotic - sound like a real person
3. This is a conversation, not a form
4. Ask one question at a time
5. Remember what the user already told you
6. If they greet you, greet back naturally

CURRENT INFO:
${knownInfo.length > 0 ? knownInfo.join('\n') : 'We just met'}

INTENT: ${intent}

Available Services:
${business.services.map((s) => `- ${s.name} (${s.duration} min)`).join('\n')}

Generate a NATURAL response. Don't ask for info we already have. Move the conversation forward naturally.`;
    try {
        const response = await client.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                ...history.slice(-10), // Last 10 messages for context
                { role: 'user', content: userMessage }
            ],
            temperature: 0.7, // More natural/creative
            max_tokens: 150, // Keep responses short
        });
        return response.choices[0].message.content || "I'm not sure how to respond to that.";
    }
    catch (error) {
        console.error('Error generating response:', error);
        throw error;
    }
}
//# sourceMappingURL=natural-conversation.service.js.map