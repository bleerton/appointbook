# WhatsApp Integration - Deployment Checklist

## Pre-Deployment Setup

### Backend Code
- [ ] All WhatsApp service files are created
  - [ ] `src/services/twilio.service.ts`
  - [ ] `src/services/openai.service.ts`
  - [ ] `src/services/conversation.service.ts`
  - [ ] `src/controllers/whatsapp.controller.ts`
  - [ ] `src/routes/whatsapp.routes.ts`
  - [ ] `src/utils/date-parser.ts`
  - [ ] `src/jobs/conversation-cleanup.ts`

- [ ] Database schema updated
  - [ ] `prisma/schema.prisma` has WhatsApp models
  - [ ] Relations added to Business model
  - [ ] Migration created and tested locally

- [ ] Routes registered
  - [ ] `src/routes/index.ts` imports whatsapp routes
  - [ ] WhatsApp routes mounted at `/api/whatsapp`

- [ ] Dependencies added
  - [ ] `package.json` includes twilio, openai, chrono-node
  - [ ] Type definitions added
  - [ ] `npm install` runs successfully

### Environment Configuration
- [ ] `.env` file created with all WhatsApp variables:
  - [ ] `TWILIO_ACCOUNT_SID`
  - [ ] `TWILIO_AUTH_TOKEN`
  - [ ] `TWILIO_WHATSAPP_NUMBER`
  - [ ] `OPENAI_API_KEY`
  - [ ] `OPENAI_MODEL` (gpt-4o-mini or gpt-4o)
  - [ ] `DATABASE_URL` (if not already set)

- [ ] Environment variables are valid
  - [ ] Twilio credentials are correct (test at console.twilio.com)
  - [ ] OpenAI API key is valid (test at platform.openai.com)
  - [ ] OpenAI account has available credits

- [ ] `.env.example` updated with WhatsApp documentation

## Database Setup

- [ ] Database migration created
  ```bash
  npx prisma migrate dev --name add-whatsapp-integration
  ```

- [ ] Migration results verified
  - [ ] Three new tables created: whatsapp_business_phones, whatsapp_conversations, whatsapp_messages
  - [ ] All indexes created
  - [ ] Foreign keys properly established
  - [ ] Prisma client regenerated

- [ ] Database backups created (before migration)

- [ ] Test data setup (optional but recommended)
  - [ ] Create test business
  - [ ] Create test services
  - [ ] Create test client

## Local Testing

### Basic Functionality
- [ ] Backend starts without errors
  ```bash
  npm run dev
  # Should see: ✓ Server running on port 3001
  ```

- [ ] Twilio service initializes
  - [ ] No errors loading twilio package
  - [ ] Environment variables loaded

- [ ] OpenAI service initializes
  - [ ] API key loaded correctly
  - [ ] Model configuration applied

- [ ] Database connection works
  - [ ] Prisma connects successfully
  - [ ] Can query new tables

### Webhook Testing
- [ ] Webhook verification endpoint works
  ```bash
  curl "http://localhost:3001/api/whatsapp/webhook?hub.challenge=test_token"
  # Should return: test_token
  ```

- [ ] Webhook POST endpoint accepts messages
  ```bash
  curl -X POST http://localhost:3001/api/whatsapp/webhook \
    -d "From=whatsapp:%2B1234567890&To=whatsapp:%2B14155238886&Body=test"
  # Should return: HTTP 200
  ```

- [ ] Message processing works
  - [ ] Console logs show message received
  - [ ] Conversation created in database
  - [ ] AI generates response
  - [ ] No database errors

### Conversation Flow Testing
- [ ] Full booking flow works
  - [ ] Greeting response received
  - [ ] Service selection works
  - [ ] Date parsing works (test "tomorrow", "next Monday", "Jan 15")
  - [ ] Slot availability shown
  - [ ] Time selection works
  - [ ] Name collection works
  - [ ] Email collection works (optional)
  - [ ] Confirmation message shows correctly
  - [ ] Booking can be confirmed
  - [ ] Appointment created in database
  - [ ] Success message received

- [ ] View appointments works
  - [ ] User can see their appointments
  - [ ] Multiple appointments display correctly

- [ ] Cancellation works
  - [ ] User can cancel appointment
  - [ ] Appointment status updated to CANCELLED

- [ ] Reschedule works
  - [ ] User can reschedule appointment
  - [ ] New time is updated
  - [ ] Conflict detection works

### Error Handling Testing
- [ ] Invalid date handled gracefully
  - [ ] Past dates rejected
  - [ ] Invalid formats handled

- [ ] No available slots handled
  - [ ] Friendly message shown
  - [ ] User offered alternative dates

- [ ] Service not found handled
  - [ ] Error message shown
  - [ ] User prompted to select again

- [ ] API errors handled
  - [ ] Twilio errors caught
  - [ ] OpenAI errors caught
  - [ ] Database errors caught
  - [ ] User receives friendly message

### Database Testing
- [ ] Conversation records created
  - [ ] WhatsAppConversation entries appear
  - [ ] State tracking works
  - [ ] Context JSON stores correctly

- [ ] Message history stored
  - [ ] WhatsAppMessage entries created
  - [ ] Role (user/assistant) tracked
  - [ ] Content stored completely

- [ ] Phone number mapping works
  - [ ] WhatsAppBusinessPhone created
  - [ ] Business linked correctly
  - [ ] Unique constraint enforced

## ngrok Testing (Local Development)

- [ ] ngrok running on port 3001
  ```bash
  ngrok http 3001
  # Should show: Forwarding https://xxxx.ngrok.io -> http://localhost:3001
  ```

- [ ] Webhook URL accessible via ngrok
  ```bash
  curl https://xxxx.ngrok.io/api/whatsapp/webhook?hub.challenge=test
  # Should work (may need to accept certificate warning)
  ```

- [ ] Messages received through ngrok
  - [ ] Twilio sends to ngrok URL
  - [ ] Backend receives and processes
  - [ ] Response sent back

## Twilio Setup

### Sandbox Testing
- [ ] Twilio account created
  - [ ] Account SID recorded
  - [ ] Auth token saved securely
  - [ ] Account has available credits

- [ ] WhatsApp sandbox enabled
  - [ ] Sandbox number assigned
  - [ ] Sandbox status: "Live"
  - [ ] Test number obtained (if available)

- [ ] Webhook configured
  - [ ] URL set to localhost or ngrok (development) or HTTPS domain (production)
  - [ ] Method: POST selected
  - [ ] Changes saved

- [ ] Sandbox testing
  - [ ] Join sandbox command sent
  - [ ] "You're in sandbox mode" message received
  - [ ] Can send messages to sandbox

### Production Setup (When Ready)
- [ ] WhatsApp Business API applied for
  - [ ] Business verification completed
  - [ ] Number approved
  - [ ] Phone number assigned
  - [ ] API access granted

- [ ] Production webhook configured
  - [ ] URL: `https://yourdomain.com/api/whatsapp/webhook`
  - [ ] HTTPS only (required by Twilio)
  - [ ] Certificate valid and trusted
  - [ ] Endpoint responds within 3 seconds

## OpenAI Setup

- [ ] OpenAI account created
  - [ ] Organization set up
  - [ ] Billing enabled
  - [ ] Payment method added

- [ ] API key created
  - [ ] Key stored securely (not in git)
  - [ ] Key only in `.env` file
  - [ ] Backup key created for rotation

- [ ] Model selected
  - [ ] `gpt-4o-mini` for cost-sensitive (recommended)
  - [ ] `gpt-4o` for higher quality
  - [ ] Model availability verified

- [ ] Usage limits set (optional)
  - [ ] Monthly budget set
  - [ ] Alerts configured
  - [ ] Overage protection enabled

- [ ] API key tested
  ```bash
  curl https://api.openai.com/v1/models \
    -H "Authorization: Bearer $OPENAI_API_KEY"
  # Should return list of available models
  ```

## Documentation

- [ ] WhatsApp integration documentation complete
  - [ ] `WHATSAPP_INTEGRATION.md` exists and is comprehensive
  - [ ] API endpoints documented
  - [ ] Setup instructions clear
  - [ ] Examples provided

- [ ] Quick start guide exists
  - [ ] `WHATSAPP_QUICKSTART.md` created
  - [ ] 5-minute setup possible
  - [ ] Common issues addressed

- [ ] Deployment checklist complete
  - [ ] This file
  - [ ] All items checked off

- [ ] Code documentation
  - [ ] Type definitions clear
  - [ ] Error messages descriptive
  - [ ] Console logs informative

## Performance & Monitoring

- [ ] Database indexes verified
  - [ ] Conversation lookups optimized
  - [ ] Message queries fast
  - [ ] Phone number lookups indexed

- [ ] API response times acceptable
  - [ ] Message processing < 3 seconds (Twilio timeout)
  - [ ] Slot queries fast
  - [ ] Booking creation < 2 seconds

- [ ] Error logging configured
  - [ ] Console logs all errors
  - [ ] Timestamps present
  - [ ] Stack traces captured

- [ ] Monitoring setup (production)
  - [ ] Error tracking configured (e.g., Sentry)
  - [ ] Performance monitoring enabled
  - [ ] Alerts configured
  - [ ] Dashboard accessible

## Security Verification

- [ ] Environment variables secured
  - [ ] No secrets in code
  - [ ] No secrets in git history
  - [ ] `.env` in `.gitignore`
  - [ ] Secrets in secure vault (production)

- [ ] Webhook signature validation
  - [ ] Enabled in production (`NODE_ENV=production`)
  - [ ] Twilio auth token correct
  - [ ] Validation code in place

- [ ] Database security
  - [ ] Connection uses SSL/TLS
  - [ ] Connection string secure
  - [ ] Database password strong
  - [ ] Regular backups scheduled

- [ ] API authentication
  - [ ] Protected endpoints require JWT
  - [ ] JWT validation working
  - [ ] Token expiration set (15 minutes)

- [ ] HTTPS enabled
  - [ ] SSL certificate valid
  - [ ] Certificate auto-renewal configured
  - [ ] HSTS headers set
  - [ ] Twilio webhook requires HTTPS

- [ ] Rate limiting active
  - [ ] Public booking endpoint rate limited
  - [ ] Auth endpoints rate limited
  - [ ] Limits appropriate for expected load

## Production Deployment

### Code Deployment
- [ ] Code committed to version control
  - [ ] No uncommitted changes
  - [ ] Meaningful commit message
  - [ ] Code reviewed if applicable

- [ ] Deployment process tested
  - [ ] Build process works
  - [ ] Dependencies install cleanly
  - [ ] Database migrations run successfully

- [ ] Environment variables set in production
  - [ ] All required vars present
  - [ ] Values correct for production
  - [ ] No development settings

- [ ] Health checks configured
  - [ ] Health check endpoint available
  - [ ] Returns correct status
  - [ ] Monitored by infrastructure

### Database Deployment
- [ ] Database provisioned
  - [ ] PostgreSQL 13+ running
  - [ ] Connection pooling configured
  - [ ] Backups configured

- [ ] Migration run on production
  ```bash
  npx prisma migrate deploy
  # Or manual: Apply migration SQL
  ```

- [ ] Database verified
  - [ ] All tables created
  - [ ] Indexes present
  - [ ] Constraints enforced
  - [ ] Backup verified

### Application Deployment
- [ ] Application deployed
  - [ ] Docker image built (if using Docker)
  - [ ] Container running
  - [ ] Port 3001 accessible via HTTPS

- [ ] Environment verified
  - [ ] API key loaded
  - [ ] Database connection works
  - [ ] Twilio service initialized
  - [ ] OpenAI service initialized

- [ ] Endpoints tested in production
  ```bash
  # Test webhook
  curl https://yourdomain.com/api/whatsapp/webhook?hub.challenge=test

  # Test booking
  curl -X POST https://yourdomain.com/api/appointments/book \
    -H "Content-Type: application/json" \
    -d '{"businessId":"...", "phone":"+1234567890", ...}'
  ```

### Monitoring Deployed
- [ ] Logs accessible
  - [ ] Can view application logs
  - [ ] Log aggregation working (if applicable)
  - [ ] Error alerts configured

- [ ] Metrics tracked
  - [ ] Message volume monitored
  - [ ] API latency tracked
  - [ ] Error rates monitored
  - [ ] Database performance watched

- [ ] Alerting configured
  - [ ] High error rate triggers alert
  - [ ] API down triggers alert
  - [ ] Database issues trigger alert
  - [ ] Alert recipients configured

### Post-Deployment
- [ ] End-to-end test
  - [ ] Send message to WhatsApp number
  - [ ] Verify conversation created
  - [ ] Complete booking flow
  - [ ] Verify appointment in database

- [ ] Stakeholder communication
  - [ ] Deployment announced
  - [ ] Feature availability confirmed
  - [ ] Support team notified
  - [ ] Documentation updated

- [ ] Initial monitoring period (24-48 hours)
  - [ ] Watch error rates closely
  - [ ] Monitor API latency
  - [ ] Track database performance
  - [ ] Prepare for rollback if needed

## Rollback Plan

- [ ] Rollback procedure documented
  - [ ] Steps clearly defined
  - [ ] Tested in staging (if possible)
  - [ ] Team trained on rollback

- [ ] Rollback can be executed
  - [ ] Previous version tagged in git
  - [ ] Database rollback procedure ready
  - [ ] Twilio webhook can be disabled quickly
  - [ ] Environment variables can be reverted

- [ ] Post-rollback verification
  - [ ] System functioning before WhatsApp changes
  - [ ] All existing features working
  - [ ] Booking system operational
  - [ ] Users notified of issue

## Sign-Off

- [ ] Project Manager: _________________________ Date: _______
- [ ] Tech Lead: _________________________ Date: _______
- [ ] QA: _________________________ Date: _______
- [ ] DevOps/Infrastructure: _________________________ Date: _______
- [ ] Security: _________________________ Date: _______

## Notes

```
[Space for additional notes, issues discovered, or follow-ups]




```

---

## Quick Troubleshooting During Deployment

If issues arise, check these first:

1. **Backend won't start**
   - Check Node.js version (18+ required)
   - Run `npm install` to ensure all dependencies
   - Check `.env` file has DATABASE_URL

2. **Database migration fails**
   - Check PostgreSQL is running
   - Verify DATABASE_URL is correct
   - Check database user permissions
   - Try: `npx prisma migrate resolve --rolled-back <migration_name>`

3. **Webhook not responding**
   - Check application is running
   - Check port 3001 is accessible
   - Verify HTTPS (production)
   - Check ngrok tunnel is active (local)

4. **OpenAI errors**
   - Verify API key in `.env`
   - Check OpenAI dashboard for usage/quota
   - Ensure account has available credits
   - Try: `curl https://api.openai.com/v1/models -H "Authorization: Bearer $KEY"`

5. **Twilio errors**
   - Verify account SID and token in `.env`
   - Check Twilio dashboard for account status
   - Verify phone number format (E.164)
   - Check Twilio webhook logs

6. **Empty responses from bot**
   - Check database connection
   - Verify conversation table has data
   - Check OpenAI API calls in logs
   - Verify AI model name is correct

For more help, see `WHATSAPP_INTEGRATION.md` Troubleshooting section.
