# Twilio WhatsApp "Invalid From and To pair" Error - Fix Guide

## Problem
When sending WhatsApp messages via Twilio, you're getting:
```
Error: Invalid From and To pair. From and To should be of the same channel
(Twilio error code 21910)
```

## Root Cause
This error occurs when:
1. The recipient phone number isn't registered in your Twilio WhatsApp account
2. In **sandbox mode**: The number hasn't explicitly joined the sandbox
3. Numbers are in different channels or not properly formatted

## Solution Options

### Option 1: Use the Twilio WhatsApp Sandbox (For Testing) ✅ RECOMMENDED FOR NOW

The sandbox number is: **+14155238886**

#### Step 1: Join the Sandbox with Your Test Phone Number

Send a WhatsApp message to the Twilio sandbox number with the code: **join [code]**

To find your sandbox code:
1. Go to https://console.twilio.com
2. Navigate to: **Messaging → Try it out → Send an SMS**
3. Look for the WhatsApp Sandbox section
4. You should see: "To get started, text **join [CODE]** to [SANDBOX_NUMBER]"

#### Step 2: Send the Join Message

From your test phone number (+38649646292 or your own number):
- Open WhatsApp
- Message the sandbox number +14155238886
- Send: `join [the-code-you-found]`
- Wait for confirmation

#### Step 3: Test the Integration Again

Once you've joined the sandbox, the webhook should work. Run the curl test:
```bash
curl -X POST http://localhost:3001/api/whatsapp/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp:%2B[YOUR_PHONE_NUMBER]&To=whatsapp:%2B14155238886&Body=Hi%20I%20need%20dental%20cleaning"
```

Replace `[YOUR_PHONE_NUMBER]` with your actual test phone number (e.g., `38649646292`).

---

### Option 2: Use Your Real WhatsApp Business Number (Production)

You mentioned seeing **+18888685078** when clicking on the Twilio number in the console.

This is your **actual WhatsApp Business number** (not the sandbox).

#### Step 1: Update Environment Variables

Edit `.env`:
```bash
TWILIO_WHATSAPP_NUMBER=whatsapp:+18888685078
```

#### Step 2: Verify Credentials

Make sure your `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` are correct:
- Account SID should start with `AC...`
- Auth Token should be your full auth token

#### Step 3: Verify Business Number Configuration

1. Go to https://console.twilio.com
2. Navigate to: **Messaging → Send an SMS**
3. Look for your WhatsApp Business number (+18888685078)
4. Ensure it's active and configured correctly

#### Step 4: Test Again

```bash
curl -X POST http://localhost:3001/api/whatsapp/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp:%2B[RECIPIENT_PHONE]&To=whatsapp:%2B18888685078&Body=Hi%20I%20need%20dental%20cleaning"
```

---

## Recommended Path Forward

1. **For immediate testing (next 10 minutes)**:
   - Use Option 1 (Sandbox)
   - Join the sandbox with your phone
   - Re-run the curl test
   - Confirm the full flow works

2. **For production (later)**:
   - Switch to Option 2 (Your real WhatsApp Business number)
   - This doesn't require Facebook connection if you already have WhatsApp Business Account
   - Update TWILIO_WHATSAPP_NUMBER to +18888685078

---

## Verification Checklist

- [ ] You know your Twilio WhatsApp sandbox code
- [ ] Your phone number has joined the sandbox (sent "join [code]" message)
- [ ] You received confirmation from Twilio's sandbox number
- [ ] `TWILIO_WHATSAPP_NUMBER` in `.env` is set correctly
- [ ] Server restarted after env changes: `npm run dev`
- [ ] Curl test passes and bot responds with actual message (not error)
- [ ] Message is saved in database (check with API endpoint)

---

## Common Issues & Solutions

### Issue: "Invalid From and To pair" still happening
- **Solution**: Verify your phone number joined the sandbox (restart from Option 1, Step 2)
- **Solution**: Check that the `from` and `to` numbers in .env match the sandbox/business setup

### Issue: Sandbox not responding
- **Solution**: Wait 5-10 seconds after joining the sandbox
- **Solution**: Try sending a simple message directly to the sandbox number first
- **Solution**: Check Twilio console for any error messages or logs

### Issue: Want to switch from sandbox to real number
- **Solution**: Update `TWILIO_WHATSAPP_NUMBER=whatsapp:+18888685078`
- **Solution**: Restart server
- **Solution**: No Facebook connection needed if you just use the WhatsApp Business number

---

## Next Steps

1. **Immediate**: Join the sandbox or update to real number (Option 1 or 2)
2. **Verify**: Run curl test and confirm messages flow end-to-end
3. **Test Full Flow**: Send actual WhatsApp message and verify appointment booking works
4. **Monitor**: Check server logs for any remaining errors
5. **Production**: When ready, switch to real WhatsApp Business number

---

## Quick Testing Command

After fixing the number configuration:

```bash
# Test with sandbox (if using Option 1)
curl -X POST http://localhost:3001/api/whatsapp/webhook \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp:%2B38649646292&To=whatsapp:%2B14155238886&Body=Hello"

# Expected response: "OK"
# Expected server log: Message processing + response sent successfully
```

If you get `Error: Invalid From and To pair`, it means the phone number still isn't registered in the sandbox.

---

## Still Need Help?

Check:
1. Twilio console (https://console.twilio.com) - any error messages?
2. Server logs - specific error codes or messages?
3. Phone number format - include + and country code (e.g., +14155238886)
