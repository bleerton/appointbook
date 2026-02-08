# Security Hardening - Testing Guide

This guide helps you test and verify all the security features that have been implemented.

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma migrate dev
npm run dev
```

Backend runs on: http://localhost:3001

### 2. Frontend Setup
```bash
cd admin-dashboard
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

---

## Security Feature Tests

### Test 1: httpOnly Cookies & Token Authentication

**Objective**: Verify tokens are stored as httpOnly cookies, not localStorage

**Steps**:
1. Open browser DevTools (F12)
2. Go to Application → Cookies
3. Login with email/password
4. Verify you see two cookies: `token` and `refreshToken`
5. Check the cookies have checkmarks for:
   - ✓ HttpOnly (prevents JavaScript access)
   - ✓ Secure (HTTPS only in production)
   - ✓ SameSite=Strict

**Expected Result**:
- Cookies are present
- localStorage is empty (no token stored)
- Both cookies have HttpOnly flag enabled

---

### Test 2: CSRF Token Protection

**Objective**: Verify CSRF tokens are required for POST/PUT/DELETE requests

**Steps**:
1. Open DevTools → Network tab
2. Login to the app
3. Perform any state-changing action (e.g., create appointment)
4. Check the request headers
5. Look for `X-CSRF-Token` header in the request

**Expected Result**:
- `X-CSRF-Token` header present in POST/PUT/DELETE requests
- Request succeeds with valid token
- Request fails (403) without token

---

### Test 3: Rate Limiting

**Objective**: Verify rate limits prevent brute force attempts

**Test 3a: Login Rate Limit (5 attempts per 15 min)**
```bash
# Try logging in with wrong password 6 times rapidly
# On the 6th attempt you should get: 429 Too Many Requests
```

**Test 3b: Booking Rate Limit (10 per hour)**
```bash
# Try creating 11 bookings from public booking page in 1 hour
# On the 11th attempt: 429 Too Many Requests
```

**Expected Result**:
- After limit exceeded: HTTP 429 response
- Error message: "Too many requests, please try again later"
- Limit resets after window expires (15 min for auth, 1 hour for booking)

---

### Test 4: Account Lockout

**Objective**: Verify accounts lock after 5 failed login attempts

**Steps**:
1. Try logging in with wrong password 5 times
2. On 5th attempt, account should lock
3. Try logging in again immediately
4. Error: "Account is locked. Please try again later."
5. Wait 30 minutes (or modify database for testing)
6. Account auto-unlocks and login works

**Expected Result**:
- After 5 failed attempts: Account locked for 30 minutes
- Subsequent login attempts fail: "Account is locked"
- Successful login: Counter resets to 0

---

### Test 5: Token Refresh (15-minute expiration)

**Objective**: Verify tokens auto-refresh without user action

**Steps**:
1. Login successfully
2. Wait 15+ minutes (or set shorter expiry in config for testing)
3. Make any API request (e.g., view appointments)
4. Frontend should auto-call `/api/auth/refresh`
5. New tokens set as cookies
6. Request retried and succeeds

**Expected Result**:
- No redirect to login
- Request succeeds despite token expiry
- New access token issued silently
- Refresh token rotated (old deleted, new issued)

---

### Test 6: Audit Logging

**Objective**: Verify all important events are logged

**Steps**:
1. Login (creates LOGIN_SUCCESS log)
2. Create an appointment
3. Logout (creates LOGOUT log)
4. Query audit logs (if accessible in admin panel)

**Expected Result**:
- Each event logged to `audit_logs` table
- Events include: action, resource, userId, ipAddress, userAgent, timestamp
- Timestamps accurate

**Query to check (in database):**
```sql
SELECT action, resource, "userId", "ipAddress", "createdAt"
FROM audit_logs
ORDER BY "createdAt" DESC
LIMIT 10;
```

---

### Test 7: Input Validation & Sanitization

**Objective**: Verify strong validation and XSS prevention

**Test 7a: Password Complexity**
```
Try registering with passwords:
- "short" → ❌ Fails (too short, no special chars)
- "Password1!" → ✓ Passes (8+ chars, upper, lower, number, special)
- "password1!" → ❌ Fails (no uppercase)
- "PASSWORD1!" → ❌ Fails (no lowercase)
```

**Test 7b: Email Validation**
```
Try:
- "invalid" → ❌ Fails
- "user@domain.com" → ✓ Passes
```

**Test 7c: Phone Validation (E.164)**
```
Try:
- "123" → ❌ Fails (too short)
- "+12125551234" → ✓ Passes (E.164 format)
- "+1 212 555 1234" → ❌ Fails (spaces not allowed)
```

**Expected Result**:
- Invalid inputs rejected with clear error messages
- No XSS attacks possible through name fields
- Validation errors shown inline on forms

---

### Test 8: Security Headers

**Objective**: Verify security headers are present in responses

**Steps**:
```bash
curl -I http://localhost:3001/health
```

**Look for headers:**
```
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Content-Security-Policy: default-src 'self'; ...
```

**Expected Result**:
- All security headers present
- HSTS enforces HTTPS for 1 year
- CSP restricts resource loading
- Frame options prevent clickjacking

---

### Test 9: CORS Restrictions

**Objective**: Verify only allowed origins can access API

**Test 9a: Allowed Origin (same-origin)**
```javascript
// From http://localhost:5173 (frontend)
fetch('http://localhost:3001/api/auth/me')
// ✓ Request succeeds
```

**Test 9b: Unauthorized Origin**
```javascript
// From https://evil.com (or different port/domain)
fetch('http://localhost:3001/api/auth/me')
// ❌ CORS error (Access-Control-Allow-Origin not set)
```

**Expected Result**:
- Requests from whitelisted origins succeed
- Requests from unauthorized origins fail with CORS error
- Credentials (cookies) only sent to trusted origins

---

### Test 10: Logout & Cookie Clearing

**Objective**: Verify logout clears all authentication cookies

**Steps**:
1. Login successfully
2. Open DevTools → Application → Cookies
3. Note the `token` and `refreshToken` cookies
4. Click Logout button
5. Check cookies again
6. Try accessing protected endpoint

**Expected Result**:
- Both `token` and `refreshToken` cookies removed
- Protected endpoints return 401 Unauthorized
- User redirected to login page

---

## Database Verification

### Verify RefreshToken Table
```sql
SELECT COUNT(*) FROM refresh_tokens WHERE "expiresAt" > NOW();
-- Should show active refresh tokens
```

### Verify AuditLog Table
```sql
SELECT COUNT(*) FROM audit_logs;
SELECT DISTINCT action FROM audit_logs;
-- Should show: LOGIN_SUCCESS, LOGIN_FAILED, REGISTER, LOGOUT
```

### Verify Account Lockout Fields
```sql
SELECT email, "failedLoginAttempts", "lockedUntil" FROM "user" LIMIT 5;
-- Should show lockout tracking fields
```

---

## Manual Security Tests

### 1. XSS Prevention Test
- Try creating a client with name: `<script>alert('XSS')</script>`
- No alert should appear
- Name should be stored sanitized (without script tags)

### 2. SQL Injection Test
- Try login with email: `' OR '1'='1`
- Should fail with "Invalid email or password"
- No SQL error revealed

### 3. CSRF Token Expiry Test
- Get CSRF token via GET /api/auth/csrf
- Wait a few minutes
- Try to use old CSRF token
- Should fail with 403 Forbidden

### 4. Token Manipulation Test
- Inspect token in DevTools
- Modify cookie value manually
- Try accessing protected endpoint
- Should fail with 401 Unauthorized

---

## Performance Impact Testing

Test that security additions don't significantly impact performance:

```bash
# Load test with Apache Bench
ab -n 100 -c 10 http://localhost:3001/health
# Should complete without timeout
```

---

## Browser DevTools Checks

### Check 1: Local Storage
- Open DevTools → Application → Local Storage
- Should be empty (no token stored)
- Only `http://localhost:5173` entries from React

### Check 2: Cookies
- Open DevTools → Application → Cookies
- Should see:
  - `token` (HttpOnly, Secure, SameSite=Strict)
  - `refreshToken` (HttpOnly, Secure, SameSite=Strict)

### Check 3: Network Tab
- Monitor all XHR/Fetch requests
- POST requests should include `X-CSRF-Token` header
- All requests should include cookies automatically

### Check 4: Console
- No errors from security middleware
- No warnings about insecure cookies
- HTTPS warnings only appear when not using HTTPS

---

## Troubleshooting

### Issue: "Cannot find module 'cookie-parser'"
**Solution**: Run `npm install` in backend directory

### Issue: Database migration fails
**Solution**:
```bash
npx prisma migrate reset  # Warning: clears database
npx prisma migrate dev
```

### Issue: CSRF token errors
**Solution**: Ensure frontend initializes CSRF token on app load

### Issue: Cookies not being set
**Solution**:
- Check `withCredentials: true` in frontend axios config
- Verify `credentials: true` in backend CORS config
- Ensure running on localhost (not 127.0.0.1)

### Issue: Rate limiting not working
**Solution**:
- Verify rate limiter middleware applied in correct order
- Check that requests are coming from consistent IP
- For testing, may need to adjust limits in `rateLimiter.ts`

---

## Production Checklist

Before deploying to production:

- [ ] All tests passing
- [ ] Tested with HTTPS enabled
- [ ] Set strong JWT_SECRET (min 32 characters)
- [ ] Updated FRONTEND_URL in .env
- [ ] Verified cookies working with HTTPS
- [ ] Checked security headers present
- [ ] Tested from multiple browsers
- [ ] Audit logs being created and stored
- [ ] Rate limiting tested under load
- [ ] Token refresh working correctly
- [ ] Account lockout tested
- [ ] CSRF tokens rotating properly

---

## Monitoring Post-Deployment

### Key Metrics to Monitor

1. **Rate Limit Hits**: `SELECT COUNT(*) FROM audit_logs WHERE action LIKE 'RATE_LIMIT_%'`
2. **Failed Logins**: Track via audit logs
3. **Account Lockouts**: Users with `lockedUntil > NOW()`
4. **Token Refresh Rate**: Monitor `/api/auth/refresh` endpoint usage
5. **CSRF Failures**: 403 responses from CSRF middleware

### Alerts to Set Up

- Multiple account lockouts (possible attack)
- High rate limit violation rate
- Unusual audit log spikes
- Failed token refresh attempts

---

## Support & Issues

If you encounter any security-related issues:

1. Check the detailed implementation document: `SECURITY_HARDENING_IMPLEMENTATION.md`
2. Review the git commits for changes made
3. Check application logs for errors
4. Verify database migrations completed
5. Ensure environment variables are correctly set

---

**Test Date**: 2026-01-31
**All Tests Should Pass Before Production Deployment**
