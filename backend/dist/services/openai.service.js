"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOpenAIClient = getOpenAIClient;
exports.extractIntent = extractIntent;
exports.generateResponse = generateResponse;
exports.formatServiceList = formatServiceList;
exports.formatAvailableSlotsMessage = formatAvailableSlotsMessage;
exports.formatConfirmationMessage = formatConfirmationMessage;
exports.formatSuccessMessage = formatSuccessMessage;
const openai_1 = __importDefault(require("openai"));
// Lazy-load OpenAI client to handle missing credentials gracefully
let openai = null;
function getOpenAIClient() {
    if (!openai) {
        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OpenAI API key not configured. Set OPENAI_API_KEY in .env');
        }
        openai = new openai_1.default({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openai;
}
// Detect if message is in Albanian
function detectLanguage(message) {
    // Albanian-specific characters and common words
    const albanianPatterns = /[çğšžÇĞŠŽ]|pershendetje|përshëndetje|përshëndetni|faleminderit|mirë|sot|nesër|të|dua|duaj|ndihmoj|shërbim|orë|koha|emri|email|termin|rezervoj|cilat|cfare|cila|ka|kam|keni|pyet|pyes|po|jo|lumtuar|mirë|ardhje|shpejtë/i;
    if (albanianPatterns.test(message)) {
        return 'Albanian';
    }
    return 'English';
}
async function extractIntent(message, conversationHistory, businessName = 'Fisi Berber') {
    const language = detectLanguage(message);
    const systemPrompt = language === 'Albanian' ? `Ti je një asistent për rezervimet e termave në ${businessName}.

GJUHË: Përgjigje në SHQIP gjithmonë.

Analizo mesazhin dhe përcakto qëllimin e përdoruesit. Kthe një objekt JSON me këto fusha:
{
  "intent": njëra nga: "GREETING", "BOOK_APPOINTMENT", "VIEW_APPOINTMENTS", "CANCEL_APPOINTMENT", "RESCHEDULE_APPOINTMENT", "ASK_SERVICES", "ASK_AVAILABILITY", "PROVIDE_NAME", "PROVIDE_TIME", "CONFIRM_BOOKING", "HELP", "UNKNOWN",
  "entities": {
    "service": "emri i shërbimit nëse është përmendur",
    "date": "YYYY-MM-DD nëse është përmendur një datë",
    "time": "HH:mm nëse është përmendur një orë",
    "name": "emri i personit nëse është dhënë",
    "email": "email nëse është dhënë"
  },
  "confidence": numër midis 0.0 dhe 1.0,
  "language": "Albanian"
}

Shembuj të qëllimeve:
- GREETING: "Përshëndetje", "Mirë dita", "Haloooo", "Përshëndetni"
- BOOK_APPOINTMENT: "Dua të marr një termin", "A mund të rezervoj për nesër?", "Dua rezervoj"
- ASK_SERVICES: "Cilat shërbime ofron?", "Çfarë shërbimesh keni?", "Cilat shërbime?"
- PROVIDE_NAME: "Emri im është Ali" (pasi të ketë kërkuar emrin)
- UNKNOWN: Çdo gjë tjetër

Ekstrakto entitetet e përmendura. Vetëm përfshi fushat në entities që kanë vlera.` : `You are an appointment booking assistant for ${businessName}.

Analyze the user's message and determine their intent. Return a valid JSON object:
{
  "intent": one of: "GREETING", "BOOK_APPOINTMENT", "VIEW_APPOINTMENTS", "CANCEL_APPOINTMENT", "RESCHEDULE_APPOINTMENT", "ASK_SERVICES", "ASK_AVAILABILITY", "PROVIDE_NAME", "PROVIDE_TIME", "CONFIRM_BOOKING", "HELP", "UNKNOWN",
  "entities": {
    "service": "service name if mentioned",
    "date": "YYYY-MM-DD format if a date is mentioned",
    "time": "HH:mm format if a time is mentioned",
    "name": "person's name if provided",
    "email": "email if provided"
  },
  "confidence": number between 0.0 and 1.0,
  "language": "English"
}

Intent examples:
- GREETING: "Hi", "Hello", "Hey"
- BOOK_APPOINTMENT: "I want to book", "Can I book tomorrow?"
- ASK_SERVICES: "What services?"
- PROVIDE_NAME: "My name is John"

Extract entities mentioned. Only include fields with values.`;
    try {
        const client = getOpenAIClient();
        const response = await client.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                ...conversationHistory,
                { role: 'user', content: message }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.3,
            max_tokens: 500,
        });
        const result = JSON.parse(response.choices[0].message.content || '{}');
        result.language = language;
        return result;
    }
    catch (error) {
        console.error('Error extracting intent:', error);
        throw error;
    }
}
async function generateResponse(intent, context, businessName, services, language = 'English') {
    const systemPrompt = language === 'Albanian' ? `Ti je një asistent i miqësishëm për ${businessName}.

RREGULLA:
1. Përgjigje në SHQIP GJITHMONË
2. Përgjigjet NATYRORE dhe të shkurta (1-2 rreshta)
3. Mos kërkoji nëse nuk e ka pyetur
4. Tone të ngrohtë dhe mirëpritës
5. Nëse greetings, përshëndet natyralisht - mos kërkoji direkt termin
6. Nëse ka thënë një shërbim specifik, kujtoje emrin e tij

KONTEKSTI:
- Intent: ${intent}
- Shërbim i zgjedhur: ${context.serviceName || 'Nuk është zgjedhur'}
- Data: ${context.date || 'Nuk është'}
- Emri: ${context.name || 'Nuk e dinë'}

Gjenero VETËM përgjigjën natyrore, asnjë JSON ose markup.` : `You are a friendly appointment booking assistant for ${businessName}.

RULES:
1. Keep responses NATURAL and SHORT (1-2 lines)
2. Don't ask for things they haven't asked for
3. Be warm and welcoming
4. If greeting, respond naturally - don't immediately ask for dates
5. If they mention a service, remember it

CONTEXT:
- Intent: ${intent}
- Selected Service: ${context.serviceName || 'Not selected'}
- Date: ${context.date || 'Not selected'}
- Name: ${context.name || 'Not given'}

Generate ONLY the natural response, no JSON or markup.`;
    try {
        const client = getOpenAIClient();
        const response = await client.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt }
            ],
            temperature: 0.7,
            max_tokens: 150,
        });
        return response.choices[0].message.content || (language === 'Albanian' ? 'Po si mund t\'ju ndihmojmë?' : 'How can I help?');
    }
    catch (error) {
        console.error('Error generating response:', error);
        throw error;
    }
}
function formatDateForDisplay(dateString, language = 'English') {
    try {
        const date = new Date(dateString);
        if (language === 'Albanian') {
            const options = {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            };
            return date.toLocaleDateString('sq-AL', options);
        }
        else {
            const options = {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            };
            return date.toLocaleDateString('en-US', options);
        }
    }
    catch {
        return dateString;
    }
}
function formatServiceList(services, language = 'English') {
    if (services.length === 0) {
        return language === 'Albanian'
            ? 'Na ndjekni, nuk kemi shërbime të disponueshme.'
            : 'Sorry, no services available right now.';
    }
    const list = services
        .filter(s => s.active)
        .map(s => `• ${s.name}`)
        .join('\n');
    return language === 'Albanian'
        ? `Shërbimi ynë:\n\n${list}\n\nCili ju intereson?`
        : `Our services:\n\n${list}\n\nWhich would you like?`;
}
function formatAvailableSlotsMessage(slots, date, language = 'English') {
    if (!slots || slots.length === 0) {
        return language === 'Albanian'
            ? 'Për këtë datë nuk ka terma të disponueshëm. Dëshironi të provoni një ditë tjetër?'
            : 'No available slots on that date. Would you like to try another day?';
    }
    const displaySlots = slots.slice(0, 8).join(', ');
    const dateStr = formatDateForDisplay(date, language);
    return language === 'Albanian'
        ? `Orët e lira për ${dateStr}:\n${displaySlots}\n\nCila orë ju përshtatet?`
        : `Available times on ${dateStr}:\n${displaySlots}\n\nWhich time works for you?`;
}
function formatConfirmationMessage(context, serviceName, businessName, language = 'English') {
    const dateStr = formatDateForDisplay(context.date, language);
    return language === 'Albanian'
        ? `📅 Përforconi rezervimin:\n\n🔧 ${serviceName}\n📆 ${dateStr}\n🕐 ${context.time}\n👤 ${context.name}${context.email ? `\n📧 ${context.email}` : ''}\n\nShtypni "po" ose "në rregull" për të konfirmuar.`
        : `📅 Please confirm your booking:\n\n🔧 ${serviceName}\n📆 ${dateStr}\n🕐 ${context.time}\n👤 ${context.name}${context.email ? `\n📧 ${context.email}` : ''}\n\nReply "confirm" to book.`;
}
function formatSuccessMessage(appointmentDate, appointmentTime, serviceName, language = 'English') {
    const dateStr = formatDateForDisplay(appointmentDate, language);
    return language === 'Albanian'
        ? `✅ Termi i rezervuar me sukses!\n\n📅 ${dateStr} në orën ${appointmentTime}\n🔧 ${serviceName}\n\nDo të merrni një kujtim 24 orë përpara. Shihemi!`
        : `✅ Booking confirmed!\n\n📅 ${dateStr} at ${appointmentTime}\n🔧 ${serviceName}\n\nYou'll receive a reminder 24 hours before. See you soon!`;
}
//# sourceMappingURL=openai.service.js.map