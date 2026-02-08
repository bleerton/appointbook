# WhatsApp AI Chatbot Integration Guide

## Overview

This guide explains how to set up and use the WhatsApp Business API integration with OpenAI GPT for the appointment booking platform. The integration enables natural language appointment booking through WhatsApp conversations.

## Architecture

```
User (WhatsApp)
    ↓
Twilio WhatsApp API
    ↓
Webhook → /api/whatsapp/webhook
    ↓
Conversation Manager (conversation.service.ts)
    ↓
OpenAI GPT-4 (intent extraction & response generation)
    ↓
Existing Booking System
    ↓
Response → Twilio → WhatsApp → User
```

## Setup Instructions

### 1. Prerequisites

- Twilio Account with WhatsApp Business API access
- OpenAI API Key
- Node.js 18+
- PostgreSQL database
- HTTPS endpoint (required by Twilio)

### 2. Install Dependencies

The required packages are already added to `package.json`:

```bash
npm install
```

Key dependencies:
- `twilio` - WhatsApp messaging
- `openai` - GPT integration
- `chrono-node` - Natural language date parsing

### 3. Environment Variables

Add to your `.env` file:

```bash
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-key
OPENAI_MODEL=gpt-4o-mini  # or gpt-4o for better quality

# Webhook URL (for ngrok during development)
WHATSAPP_WEBHOOK_URL=https://yourdomain.com/api/whatsapp/webhook
```

### 4. Database Migration

Run the Prisma migration to create WhatsApp tables:

```bash
npx prisma migrate dev --name add-whatsapp-integration
```

This creates three new tables:
- `whatsapp_business_phones` - Maps business phone numbers
- `whatsapp_conversations` - Tracks conversation state
- `whatsapp_messages` - Stores message history

### 5. Configure Twilio Webhook

1. Go to Twilio Console → WhatsApp Senders
2. Select your WhatsApp number
3. Set webhook URL to: `https://yourdomain.com/api/whatsapp/webhook`
4. Use POST method
5. Save

For local development with ngrok:

```bash
# Terminal 1: Start your backend
npm run dev

# Terminal 2: Start ngrok
ngrok http 3001

# Use ngrok URL for webhook: https://xxxx.ngrok.io/api/whatsapp/webhook
```

## API Endpoints

### Public Webhook Endpoints (No Authentication)

#### POST `/api/whatsapp/webhook`
Receives incoming WhatsApp messages from Twilio. This is the main webhook endpoint.

**Request body:**
```json
{
  "From": "+1234567890",
  "To": "+14155238886",
  "Body": "I'd like to book an appointment"
}
```

**Response:** 200 OK (always returns 200 to Twilio)

#### GET `/api/whatsapp/webhook`
Twilio webhook verification. Used during setup.

**Query parameters:**
- `hub.challenge` - Challenge token from Twilio

**Response:** Returns the challenge token

### Protected Business Endpoints (Requires Authentication)

#### POST `/api/whatsapp/configure/:businessId`
Configure WhatsApp phone number for a business.

**Request body:**
```json
{
  "phoneNumber": "+14155238886",
  "twilioSid": "optional_twilio_sid",
  "isActive": true
}
```

**Response:**
```json
{
  "id": "cuid",
  "phoneNumber": "+14155238886",
  "businessId": "business_id",
  "isActive": true,
  "createdAt": "2024-01-31T..."
}
```

#### GET `/api/whatsapp/config/:businessId`
Get WhatsApp configuration for a business.

**Response:**
```json
{
  "id": "cuid",
  "phoneNumber": "+14155238886",
  "businessId": "business_id",
  "isActive": true
}
```

#### GET `/api/whatsapp/conversations/:businessId`
Get active conversations for a business (paginated).

**Query parameters:**
- `limit` - Results per page (default: 20)
- `offset` - Pagination offset (default: 0)

**Response:**
```json
{
  "conversations": [
    {
      "id": "conv_id",
      "whatsappPhone": "+1234567890",
      "businessId": "bus_id",
      "state": "ASKING_SERVICE",
      "context": { "serviceId": "svc_id" },
      "messages": [
        {
          "id": "msg_id",
          "role": "user",
          "content": "I need a dental cleaning"
        }
      ]
    }
  ],
  "total": 42,
  "limit": 20,
  "offset": 0
}
```

#### GET `/api/whatsapp/conversations/:businessId/:conversationId`
Get full conversation history.

**Response:**
```json
{
  "id": "conv_id",
  "whatsappPhone": "+1234567890",
  "state": "COMPLETED",
  "context": {
    "serviceId": "svc_id",
    "date": "2024-02-15",
    "time": "10:00",
    "name": "John Doe"
  },
  "messages": [
    {
      "id": "msg_id",
      "role": "user",
      "content": "Hi, I want to book",
      "createdAt": "2024-01-31T..."
    }
  ]
}
```

#### POST `/api/whatsapp/conversations/:businessId/:conversationId/reset`
Reset a conversation to initial state (admin only).

**Response:**
```json
{
  "message": "Conversation reset",
  "data": {
    "state": "GREETING",
    "context": null
  }
}
```

## Conversation Flow

### Example: Booking Appointment

```
User: Hi, I need a dental cleaning
Bot: What service would you like?
     1. Dental Cleaning (30min)
     2. Root Canal (60min)

User: 1
Bot: When would you like to come? (e.g., tomorrow, next Monday, Jan 15)

User: Tomorrow at 2pm
Bot: Available times on Thursday, Feb 1:
     2:00 PM, 2:30 PM, 3:00 PM, 3:30 PM

User: 2:00 PM
Bot: Great! What's your name?

User: John Smith
Bot: What's your email? (or reply 'skip')

User: john@example.com
Bot: Please confirm your booking:
     Service: Dental Cleaning
     Date: Thursday, Feb 1, 2024
     Time: 2:00 PM
     Name: John Smith
     Email: john@example.com

     Reply 'confirm' to book or 'change' to modify.

User: confirm
Bot: ✅ Booking confirmed!
     📅 Thursday, Feb 1, 2024 at 2:00 PM
     🏥 Dental Cleaning
     You'll receive a reminder 24 hours before. See you soon!
```

### Conversation States

The chatbot tracks conversation state to maintain context:

- **GREETING** - Initial state, user just started
- **ASKING_SERVICE** - Asking user to select service
- **ASKING_DATE** - Asking user for appointment date
- **ASKING_TIME** - Asking user for specific time
- **ASKING_NAME** - Collecting client name
- **ASKING_EMAIL** - Collecting email (optional)
- **CONFIRMING** - Waiting for final confirmation
- **COMPLETED** - Booking complete, conversation reset

### Intent Types

The AI recognizes these intents:

- **BOOK_APPOINTMENT** - User wants to book an appointment
- **VIEW_APPOINTMENTS** - User wants to see their appointments
- **CANCEL_APPOINTMENT** - User wants to cancel
- **RESCHEDULE_APPOINTMENT** - User wants to change appointment time
- **ASK_SERVICES** - User asks what services are available
- **ASK_AVAILABILITY** - User asks about available times
- **GREETING** - User greets the bot
- **HELP** - User asks for help
- **UNKNOWN** - Intent not recognized

## Database Schema

### WhatsAppConversation Table

```prisma
model WhatsAppConversation {
  id              String   @id @default(cuid())
  whatsappPhone   String   // E.164 format: +1234567890
  businessId      String
  state           String   @default("GREETING")
  context         Json?    // Stores extracted booking details
  lastMessageAt   DateTime @updatedAt
  createdAt       DateTime @default(now())

  business Business @relation(fields: [businessId], references: [id], onDelete: Cascade)
  messages WhatsAppMessage[]

  @@unique([whatsappPhone, businessId])
  @@index([whatsappPhone])
  @@index([businessId])
  @@index([lastMessageAt])
}
```

**Context JSON structure:**
```json
{
  "serviceId": "service_cuid",
  "serviceName": "Dental Cleaning",
  "date": "2024-02-01",
  "time": "14:00",
  "name": "John Smith",
  "email": "john@example.com",
  "availableSlots": ["14:00", "14:30", "15:00"],
  "attemptCount": 1
}
```

### WhatsAppMessage Table

```prisma
model WhatsAppMessage {
  id             String   @id @default(cuid())
  conversationId String
  role           String   // "user" | "assistant" | "system"
  content        String   @db.Text
  createdAt      DateTime @default(now())

  conversation WhatsAppConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId])
  @@index([createdAt])
}
```

### WhatsAppBusinessPhone Table

```prisma
model WhatsAppBusinessPhone {
  id            String   @id @default(cuid())
  phoneNumber   String   @unique // E.164 format: +14155238886
  businessId    String   @unique
  twilioSid     String?  // Optional Twilio SID
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  business Business @relation(fields: [businessId], references: [id], onDelete: Cascade)

  @@index([phoneNumber])
}
```

## Service Integration

### OpenAI Service (`src/services/openai.service.ts`)

Handles AI-powered intent recognition and response generation.

**Key functions:**

- `extractIntent()` - Analyzes user message to determine intent and extract entities
- `generateResponse()` - Creates natural language responses
- `formatConfirmationMessage()` - Formats booking confirmation
- `formatAvailableSlotsMessage()` - Formats available time slots
- `formatSuccessMessage()` - Formats booking success message

### Conversation Service (`src/services/conversation.service.ts`)

Manages conversation state and booking workflow.

**Key functions:**

- `processConversation()` - Main entry point for processing messages
- `handleBookingFlow()` - Manages multi-step booking process
- `handleViewAppointments()` - Lists user's appointments
- `handleCancellation()` - Cancels appointment
- `handleReschedule()` - Reschedules appointment
- `cleanupStaleConversations()` - Resets inactive conversations

### Twilio Service (`src/services/twilio.service.ts`)

Handles WhatsApp message sending and Twilio integration.

**Key functions:**

- `sendWhatsAppMessage()` - Sends message via WhatsApp
- `validateTwilioSignature()` - Validates webhook authenticity
- `getMessageStatus()` - Retrieves message delivery status

### Date Parser (`src/utils/date-parser.ts`)

Parses natural language dates and times.

**Functions:**

- `parseNaturalLanguageDate()` - Converts "tomorrow", "next Monday", etc. to YYYY-MM-DD
- `parseNaturalLanguageTime()` - Converts "2pm", "14:30", etc. to HH:mm
- `parseNaturalLanguageDateAndTime()` - Parses both together
- `isValidDateFormat()` - Validates YYYY-MM-DD format
- `isValidTimeFormat()` - Validates HH:mm format

## Error Handling

The system handles these error scenarios gracefully:

| Error | Response |
|-------|----------|
| No available slots | "Sorry, no available slots on that date. Would you like to try another day?" |
| Invalid date format | "I didn't understand that date. Try 'tomorrow', 'next Monday', or 'Jan 15'." |
| Service not found | "I couldn't find that service. Please choose from the list." |
| API errors | "Sorry, something went wrong. Please try again." |
| Booking conflict | "That time slot is no longer available. Please choose another." |

## Conversation Cleanup

Conversations older than 24 hours are automatically reset to the GREETING state to free up resources.

Configure cleanup job in your main application startup:

```typescript
import { scheduleConversationCleanup } from './jobs/conversation-cleanup.js';

// In your app initialization
scheduleConversationCleanup();
```

Requires `node-cron` package (optional):

```bash
npm install node-cron
npm install @types/node-cron --save-dev
```

## Costs

### Twilio WhatsApp

- **User-initiated messages**: FREE (customer initiates conversation)
- **Business-initiated messages**: ~$0.005/message (business sends first)
- **Typical cost**: $5-20/month for 100-500 conversations

### OpenAI

- **gpt-4o-mini**: ~$0.01 per conversation (6-10 API calls)
- **gpt-4o**: ~$0.03 per conversation (higher quality, more tokens)
- **Typical cost**: $10-30/month for 100-500 conversations

**Total estimated monthly cost**: $15-50 (moderate usage)

## Security Considerations

1. **Webhook Validation** - Always validate Twilio signatures in production
2. **Rate Limiting** - Public booking endpoint has rate limits
3. **PII Protection** - Phone numbers and personal data are encrypted
4. **Data Retention** - Message history stored for 30 days by default
5. **Access Control** - Admin endpoints require authentication
6. **HTTPS Required** - Twilio requires HTTPS endpoints (production only)

## Testing

### Local Testing with ngrok

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start ngrok
ngrok http 3001

# Terminal 3: Test webhook
curl -X POST https://xxxx.ngrok.io/api/whatsapp/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp:%2B1234567890&To=whatsapp:%2B14155238886&Body=Hi"
```

### Test Conversations

1. **Greeting Flow** - Send "Hi" and verify greeting response
2. **Service Selection** - Send service name or number
3. **Date Parsing** - Test "tomorrow", "next Monday", "Jan 15"
4. **Time Selection** - Test various time formats
5. **Booking Confirmation** - Complete full booking flow
6. **Cancellation** - Book appointment then cancel
7. **View Appointments** - Send "show my appointments"
8. **Reschedule** - Reschedule existing appointment
9. **Error Handling** - Test invalid inputs

## Monitoring

Monitor these metrics:

- Conversation completion rate (bookings / total conversations)
- Average messages per conversation
- Drop-off points (where users abandon)
- OpenAI API usage and costs
- Twilio message delivery rates
- Error rates by type

Enable logging to track issues:

```bash
# In conversation.service.ts
console.log(`[WhatsApp] Processing message from ${userPhone}`);
console.log(`[WhatsApp] Extracted intent: ${intent}`);
```

## Troubleshooting

### Messages Not Received

1. Check Twilio webhook URL is correct and HTTPS
2. Verify phone number is E.164 format (+1234567890)
3. Check Twilio logs for delivery failures
4. Ensure WhatsApp Business number is active

### OpenAI Errors

1. Verify OPENAI_API_KEY is set
2. Check API usage in OpenAI dashboard
3. Ensure model name is correct (gpt-4o-mini or gpt-4o)
4. Check rate limits: https://platform.openai.com/account/billing/limits

### Conversation Not Updating

1. Check database connection
2. Verify WhatsApp phone number matches stored format
3. Check Prisma migrations ran successfully
4. Look for database errors in logs

### Webhook Not Triggering

1. Verify ngrok tunnel is active
2. Check webhook URL in Twilio settings
3. Test with curl or Postman
4. Check server logs for incoming requests

## Future Enhancements

- [ ] Multi-language support
- [ ] Voice message transcription
- [ ] Image/document support
- [ ] Payment processing
- [ ] Custom AI model fine-tuning
- [ ] Analytics dashboard
- [ ] A/B testing of responses
- [ ] Proactive reminders
- [ ] Live agent handoff
- [ ] Calendar sync (Google Calendar, Outlook)

## Support

For issues or questions:

1. Check logs: `npm run dev` (show console output)
2. Review conversation history: `GET /api/whatsapp/conversations/:businessId/:conversationId`
3. Reset conversation: `POST /api/whatsapp/conversations/:businessId/:conversationId/reset`
4. Check Twilio logs: https://console.twilio.com/
5. Test OpenAI API: https://platform.openai.com/playground

## License

Part of the Appointment Platform. See main LICENSE file.
