# WhatsApp Integration - Quick Start Guide

## 5-Minute Setup

### Step 1: Install Dependencies (1 min)

```bash
cd backend
npm install
```

### Step 2: Create Database Tables (2 min)

```bash
# Run Prisma migration
npx prisma migrate dev --name add-whatsapp-integration

# The system will:
# - Create three new database tables
# - Update Prisma client
# - Show migration status
```

### Step 3: Configure Environment (1 min)

Edit `.env` and add:

```bash
# Get these from Twilio console (https://console.twilio.com/)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Get this from OpenAI (https://platform.openai.com/api-keys)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Model choice (gpt-4o-mini = cheaper, gpt-4o = better quality)
OPENAI_MODEL=gpt-4o-mini
```

### Step 4: Start Backend

```bash
npm run dev
```

Should see: `✓ Server running on port 3001`

### Step 5: Configure Twilio Webhook (1 min)

1. Go to https://console.twilio.com/
2. Click "Messaging" → "WhatsApp Senders"
3. Select your WhatsApp number
4. Find "When a message comes in" section
5. Set URL to: `https://yourdomain.com/api/whatsapp/webhook`
6. Method: POST
7. Save

**For local testing with ngrok:**

```bash
# Terminal 2: Start ngrok
ngrok http 3001

# Use ngrok URL in Twilio: https://xxxx.ngrok.io/api/whatsapp/webhook
```

## Done! 🎉

Your WhatsApp chatbot is now live. Users can:

1. **Message your business WhatsApp number**
2. **Book appointments naturally:**
   ```
   User: Hi, I need a dental cleaning tomorrow at 2pm
   Bot: What's your name?
   User: John Smith
   Bot: Please confirm... Reply 'confirm' to book
   User: confirm
   Bot: ✅ Booking confirmed!
   ```

## Common Commands

### View Active Conversations

```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3001/api/whatsapp/conversations/BUSINESS_ID
```

### Reset a Conversation

```bash
curl -X POST -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3001/api/whatsapp/conversations/BUSINESS_ID/CONVERSATION_ID/reset
```

### View Conversation History

```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3001/api/whatsapp/conversations/BUSINESS_ID/CONVERSATION_ID
```

## Testing the Webhook

```bash
curl -X POST http://localhost:3001/api/whatsapp/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp:%2B1234567890&To=whatsapp:%2B14155238886&Body=Hi"
```

Expected response: HTTP 200 OK

## What Just Happened?

Your system now:

✅ **Receives WhatsApp messages** via Twilio webhook
✅ **Understands intent** using OpenAI's GPT-4
✅ **Manages conversation state** through database
✅ **Books appointments** automatically via existing API
✅ **Sends responses** back to WhatsApp

All connected through three new database tables and ~500 lines of new code.

## Conversation States

```
User sends message → Bot asks for service → Bot asks for date →
Bot shows available times → Bot asks for name → Bot confirms →
Bot books appointment → Bot sends confirmation → Done!
```

## Cost Estimate

| Service | Cost per Message | Monthly (500 msgs) |
|---------|------------------|-------------------|
| Twilio WhatsApp | FREE (user-initiated) | FREE |
| OpenAI gpt-4o-mini | ~$0.01 | ~$10 |
| **Total** | - | **~$10** |

(Plus infrastructure costs for hosting)

## Troubleshooting

### Messages not arriving?

```bash
# Check Twilio webhook is active
# Terminal: Check ngrok is running
# Terminal: Check backend logs for errors
tail -f backend.log | grep WhatsApp
```

### OpenAI API errors?

```bash
# Verify API key
echo $OPENAI_API_KEY

# Check usage at https://platform.openai.com/account/billing/usage
# Ensure you have API credits remaining
```

### Webhook not triggering?

```bash
# Test webhook directly
curl -X POST http://localhost:3001/api/whatsapp/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp:%2B1234567890&To=whatsapp:%2B14155238886&Body=test"

# Should return HTTP 200
```

## Next Steps

1. **Customize responses** - Edit `src/services/openai.service.ts`
2. **Add more intents** - Modify intent handling in `src/services/conversation.service.ts`
3. **Monitor conversations** - Use `/api/whatsapp/conversations` endpoint
4. **Schedule cleanup** - Install node-cron and configure cleanup job
5. **Go to production** - Set up proper HTTPS, monitoring, and scaling

## Documentation

- **Full Setup Guide:** `WHATSAPP_INTEGRATION.md`
- **Implementation Details:** `IMPLEMENTATION_SUMMARY.md`
- **API Reference:** `WHATSAPP_INTEGRATION.md` (API Endpoints section)

## Support

**Before asking for help, check:**

1. Is backend running? `npm run dev`
2. Is ngrok running (for local)? `ngrok http 3001`
3. Is Twilio webhook URL correct? (console.twilio.com)
4. Are environment variables set? `echo $TWILIO_ACCOUNT_SID`
5. Did migration run? `npx prisma migrate status`
6. Are dependencies installed? `npm list twilio openai`

## You're All Set! 🚀

Your WhatsApp AI chatbot is ready to book appointments. Start your backend, configure Twilio, and watch conversations happen in real-time!

```bash
npm run dev
# ✓ Server running on port 3001
# ✓ Ready for WhatsApp messages!
```
