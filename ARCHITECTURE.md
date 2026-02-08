# WhatsApp AI Chatbot Integration - Architecture Documentation

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         EXTERNAL SERVICES                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  User (WhatsApp)          Twilio Cloud             OpenAI API              │
│      ↓                        ↓                         ↓                    │
│  [📱] ←────────────→ [Twilio WhatsApp]  [gpt-4o-mini/gpt-4o]              │
│      sends/receives    messaging service      intent recognition           │
│      messages          for WhatsApp          response generation           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                      ▲
                                      │
                                      │ HTTPS
                                      │
┌─────────────────────────────────────────────────────────────────────────────┐
│                    YOUR APPLICATION (BACKEND)                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────┐          │
│  │                   HTTP/Express Routes                         │          │
│  ├──────────────────────────────────────────────────────────────┤          │
│  │  POST /api/whatsapp/webhook                  [Public]        │          │
│  │  GET  /api/whatsapp/webhook                  [Public]        │          │
│  │  POST /api/whatsapp/configure/:id            [Protected]     │          │
│  │  GET  /api/whatsapp/conversations/:id        [Protected]     │          │
│  │  ...                                                          │          │
│  └──────────────────────────────────────────────────────────────┘          │
│                                 ▲                                           │
│                                 │                                           │
│                                 ▼                                           │
│  ┌──────────────────────────────────────────────────────────────┐          │
│  │            WhatsApp Controller                               │          │
│  │  (whatsapp.controller.ts)                                   │          │
│  └──────────────────────────────────────────────────────────────┘          │
│                │                              │                            │
│                ├──────────────┬───────────────┤                            │
│                ▼              ▼               ▼                            │
│  ┌──────────────────┐ ┌──────────────┐ ┌──────────────┐                   │
│  │ Webhook Handler  │ │ Configuration│ │ Conversation │                   │
│  │ - Verify Twilio  │ │ - Save Phone │ │ - Get History│                   │
│  │ - Parse message  │ │ - Get Config │ │ - Reset State│                   │
│  │ - Route to conv  │ │              │ │              │                   │
│  └──────────────────┘ └──────────────┘ └──────────────┘                   │
│                │                                                           │
│                └────────────────┬────────────────────────────────┐         │
│                                 ▼                                ▼         │
│                   ┌──────────────────────────────────────────────────┐     │
│                   │  Conversation Service                           │     │
│                   │  (conversation.service.ts)                     │     │
│                   └──────────────────────────────────────────────────┘     │
│                        │          │          │          │                  │
│                        ▼          ▼          ▼          ▼                  │
│           ┌─────────────────────────────────────────────────┐             │
│           │ State Management    Intent Processing    Handlers│             │
│           ├─────────────────────────────────────────────────┤             │
│           │ getOrCreate         extractIntent()    handleBooking          │
│           │ updateState         generateResponse   handleView            │
│           │ saveMessage         formatMessages     handleCancel          │
│           │ resetConversation   parseEntities      handleReschedule      │
│           └─────────────────────────────────────────────────┘             │
│                        │              │              │                    │
│                        ▼              ▼              ▼                    │
│        ┌──────────┐ ┌──────────────┐ ┌──────────────────────┐             │
│        │  Twilio  │ │   OpenAI     │ │  Appointment Service │             │
│        │ Service  │ │   Service    │ │ (existing)           │             │
│        └──────────┘ └──────────────┘ └──────────────────────┘             │
│            │            │                       │                         │
│            └────────────┼───────────────────────┘                         │
│                         ▼                                                  │
│        ┌──────────────────────────────────────┐                           │
│        │      Database / Prisma ORM           │                           │
│        ├──────────────────────────────────────┤                           │
│        │  WhatsAppConversation                │                           │
│        │  WhatsAppMessage                     │                           │
│        │  WhatsAppBusinessPhone               │                           │
│        │  (+ existing tables)                 │                           │
│        └──────────────────────────────────────┘                           │
│                                                                            │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Request Flow Diagram

```
User sends WhatsApp message
         │
         ▼
  Twilio receives message
         │
         ▼
POST /api/whatsapp/webhook
         │
         ├─ Validate Twilio signature
         │
         └─ Extract message data
             (From: user phone, To: business phone, Body: message text)
             │
             ▼
       Find Business by phone number
             │
             ├─ Not found → Send error → Return 200
             │
             └─ Found → processConversation()
                   │
                   ├─ Get or create conversation record
                   │
                   ├─ Save user message to database
                   │
                   ├─ Get message history (last 20 messages)
                   │
                   ├─ Call OpenAI to extract intent
                   │  ├─ Determine user intent
                   │  ├─ Extract entities (service, date, time, name, email)
                   │  └─ Return confidence score
                   │
                   ├─ Route based on intent
                   │  ├─ BOOKING_APPOINTMENT → handleBookingFlow()
                   │  ├─ VIEW_APPOINTMENTS → handleViewAppointments()
                   │  ├─ CANCEL → handleCancellation()
                   │  └─ ... (other intents)
                   │
                   └─ handleBookingFlow() state machine
                      │
                      ├─ State: GREETING → Ask for service
                      │
                      ├─ State: ASKING_SERVICE → Validate service selection
                      │          └─ Get slots for date
                      │
                      ├─ State: ASKING_DATE → Validate date format
                      │          └─ Check if date in future
                      │
                      ├─ State: ASKING_TIME → Show available slots
                      │          └─ Get available times from slot service
                      │
                      ├─ State: ASKING_NAME → Collect name
                      │
                      ├─ State: ASKING_EMAIL → Collect email (optional)
                      │
                      ├─ State: CONFIRMING → Show booking summary
                      │
                      └─ User confirms → bookAppointment()
                         └─ Save to database
                            └─ Update state to COMPLETED
                               └─ Send success message
                                  │
                                  ▼
                   Update conversation state in database
                                  │
                                  ▼
                   Generate response message (via OpenAI)
                                  │
                                  ▼
                   Save assistant message to database
                                  │
                                  ▼
                   Send response via Twilio
                                  │
                                  ▼
                   Return HTTP 200 (always to Twilio)
                                  │
                                  ▼
                   Twilio delivers message to WhatsApp
                                  │
                                  ▼
                   User receives message
```

## State Machine Diagram

```
                    ┌──────────────┐
                    │   GREETING   │
                    │  (New user)  │
                    └──────────────┘
                           │
                           │ (User sends any message)
                           ▼
                    ┌──────────────────┐
                    │ ASKING_SERVICE   │
                    │ (Select service) │
                    └──────────────────┘
                           │
                           │ (Service selected)
                           ▼
                    ┌──────────────────┐
                    │  ASKING_DATE     │
                    │ (When? tomorrow) │
                    └──────────────────┘
                           │
                           │ (Valid date provided)
                           ▼
                    ┌──────────────────┐
                    │  ASKING_TIME     │
                    │ (Which time?)    │
                    └──────────────────┘
                           │
                           │ (Time selected)
                           ▼
                    ┌──────────────────┐
                    │  ASKING_NAME     │
                    │ (Your name?)     │
                    └──────────────────┘
                           │
                           │ (Name provided)
                           ▼
                    ┌──────────────────┐
                    │ ASKING_EMAIL     │
                    │ (Optional email) │
                    └──────────────────┘
                           │
                           │ (Email or skip)
                           ▼
                    ┌──────────────────┐
                    │  CONFIRMING      │
                    │ (Please confirm) │
                    └──────────────────┘
                        ▲  │
                    Change││ Confirm
                        │  ▼
                    ┌──────────────────┐
                    │   COMPLETED      │
                    │ (Booking created)│
                    └──────────────────┘
```

## Database Schema Diagram

```
┌────────────────────────────┐
│       Business             │
├────────────────────────────┤
│ id (PK)                    │
│ name                       │
│ email                      │
│ phone                      │
│ ... (other fields)         │
└────────────────────────────┘
        ▲         ▲
        │         │
        │1        │1
        │         │
        │         └─────────────┐
        │                       │
        │              ┌────────────────────────────┐
        │              │ WhatsAppBusinessPhone      │
        │              ├────────────────────────────┤
        │              │ id (PK)                    │
        │              │ phoneNumber (UNIQUE)       │
        │              │ businessId (FK, UNIQUE)    │─────┐
        │              │ twilioSid (optional)       │     │
        │              │ isActive                   │     │
        │              │ createdAt, updatedAt       │     │
        │              └────────────────────────────┘     │
        │                                                  │
        │                                                  │
        │              ┌────────────────────────────┐      │
        │              │ WhatsAppConversation       │      │
        │              ├────────────────────────────┤      │
        │              │ id (PK)                    │      │
        │              │ whatsappPhone              │      │
        │              │ businessId (FK) ◄──────────┼─────┘
        │              │ state (enum)               │
        │              │ context (JSON)             │
        │              │ lastMessageAt              │
        │              │ createdAt                  │
        │              │ UNIQUE(phone, businessId) │
        │              └────────────────────────────┘
        │                       │
        │                   1   │   ∞
        │                       │
        │              ┌────────────────────────────┐
        │              │ WhatsAppMessage            │
        │              ├────────────────────────────┤
        │              │ id (PK)                    │
        │              │ conversationId (FK)        │
        │              │ role (user/assistant)      │
        │              │ content (TEXT)             │
        │              │ createdAt                  │
        │              └────────────────────────────┘
        │
        └─ (relates to)



┌────────────────────────────┐
│       Client               │
│ (Existing - reused)        │
├────────────────────────────┤
│ id (PK)                    │
│ phone                      │
│ name                       │
│ email                      │
│ businessId (FK)            │
│ UNIQUE(phone, businessId)  │
└────────────────────────────┘
        ▲
        │ (linked via)
        │
┌────────────────────────────┐
│     Appointment            │
│   (Existing - reused)      │
├────────────────────────────┤
│ id (PK)                    │
│ date                       │
│ startTime                  │
│ endTime                    │
│ status                     │
│ clientId (FK)              │
│ serviceId (FK)             │
│ businessId (FK)            │
│ ... (other fields)         │
└────────────────────────────┘
```

## Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         HTTP Layer                                  │
│  whatsapp.routes.ts → whatsapp.controller.ts                       │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│              Business Logic / Orchestration Layer                    │
│  conversation.service.ts                                            │
│  ├─ State machine management                                        │
│  ├─ Booking workflow                                                │
│  └─ Integration with other services                                 │
└─────────────────────────────────────────────────────────────────────┘
        │                           │                      │
        ▼                           ▼                      ▼
┌──────────────────┐    ┌──────────────────┐   ┌──────────────────┐
│ AI/NLP Layer     │    │ Integration      │   │ Utility Layer    │
│                  │    │ Services         │   │                  │
│ openai.service   │    ├──────────────────┤   │ date-parser.ts   │
│ ├─ extractIntent │    │ appointment      │   │ ├─ parseDate     │
│ ├─ generateResp  │    │ service (ext.)   │   │ ├─ parseTime     │
│ └─ formatMessage │    │                  │   │ └─ validate      │
│                  │    │ slot.service     │   │                  │
│ twilio.service   │    │ (existing)       │   │ (phone normalize)│
│ ├─ sendMessage   │    │                  │   │                  │
│ ├─ validateSig   │    │ client.service   │   │                  │
│ └─ getStatus     │    │ (existing)       │   │                  │
│                  │    │                  │   │                  │
└──────────────────┘    └──────────────────┘   └──────────────────┘

                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Data Persistence Layer                           │
│  Prisma ORM + PostgreSQL                                            │
│  ├─ whatsapp_conversations (state tracking)                         │
│  ├─ whatsapp_messages (history)                                     │
│  ├─ whatsapp_business_phones (config)                               │
│  ├─ appointments (existing)                                         │
│  ├─ clients (existing)                                              │
│  └─ ... (other existing tables)                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow Through Booking State Machine

```
                                Message Input
                                     │
                                     ▼
                          ┌────────────────────┐
                          │ Extract Conversation│
                          │ State & Context     │
                          └────────────────────┘
                                     │
                                     ▼
                          ┌────────────────────┐
                          │ Check Conversation │
                          │ State              │
                          └────────────────────┘
                                     │
                 ┌───────────────────┼───────────────────┐
                 │                   │                   │
          ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐
          │Greeting     │    │Service      │    │Date         │
          │State        │    │Selection    │    │Selection    │
          │             │    │             │    │             │
          │ Ask service │    │Parse service│    │Parse date   │
          │ selection   │    │Get slots    │    │Validate     │
          │             │    │             │    │             │
          └─────────────┘    └─────────────┘    └─────────────┘
                 │                   │                   │
                 └───────────────────┼───────────────────┘
                                     │
                 ┌───────────────────┼───────────────────┐
                 │                   │                   │
          ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐
          │Time         │    │Name         │    │Email        │
          │Selection    │    │Collection   │    │Collection   │
          │             │    │             │    │             │
          │Show slots   │    │Collect name │    │Collect email│
          │Parse time   │    │Validate     │    │Optional     │
          │             │    │             │    │             │
          └─────────────┘    └─────────────┘    └─────────────┘
                 │                   │                   │
                 └───────────────────┼───────────────────┘
                                     │
                          ┌──────────▼─────────┐
                          │  Confirmation      │
                          │  Display summary   │
                          │  Wait for confirm  │
                          └────────────────────┘
                                     │
                     ┌───────────────┴───────────────┐
                     │                               │
              ┌──────▼──────┐              ┌────────▼──────┐
              │ Confirm     │              │ Change        │
              │ Create      │              │ Go back to    │
              │ appointment │              │ service sel.  │
              │ Send success│              │               │
              │ Reset state │              └────────────────┘
              └─────────────┘                       │
                     │                              └──────┐
                     │                                     │
                     └──────────────────┬──────────────────┘
                                        │
                                        ▼
                            ┌─────────────────┐
                            │ Next Message    │
                            │ (or timeout)    │
                            └─────────────────┘
```

## Technology Stack Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│ External Services                                                   │
├─────────────────────────────────────────────────────────────────────┤
│ • Twilio WhatsApp API (message delivery)                            │
│ • OpenAI GPT-4o / gpt-4o-mini (AI/NLP)                             │
└─────────────────────────────────────────────────────────────────────┘
                              ▲
                              │
┌─────────────────────────────────────────────────────────────────────┐
│ Backend Runtime & Frameworks                                        │
├─────────────────────────────────────────────────────────────────────┤
│ • Node.js 18+ (Runtime)                                            │
│ • TypeScript (Language)                                             │
│ • Express.js (HTTP Framework)                                       │
└─────────────────────────────────────────────────────────────────────┘
                              ▲
                              │
┌─────────────────────────────────────────────────────────────────────┐
│ Core Libraries & Dependencies                                       │
├─────────────────────────────────────────────────────────────────────┤
│ • Prisma (ORM)                                                     │
│ • twilio (WhatsApp SDK)                                            │
│ • openai (OpenAI SDK)                                              │
│ • chrono-node (Date parsing)                                       │
│ • zod (Validation)                                                 │
│ • jsonwebtoken (Auth)                                              │
│ • bcryptjs (Hashing)                                               │
└─────────────────────────────────────────────────────────────────────┘
                              ▲
                              │
┌─────────────────────────────────────────────────────────────────────┐
│ Database                                                            │
├─────────────────────────────────────────────────────────────────────┤
│ • PostgreSQL 13+ (Relational Database)                             │
│ • Connection Pooling (PgBouncer recommended for prod)              │
└─────────────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                         Production Environment                         │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  ┌──────────────────────────────┐      ┌──────────────────────────┐  │
│  │  Twilio WhatsApp (Cloud)     │      │  OpenAI API (Cloud)      │  │
│  │  • Message delivery          │      │  • Intent recognition    │  │
│  │  • Webhook endpoints         │      │  • Response generation   │  │
│  └──────────────────────────────┘      └──────────────────────────┘  │
│           │                                        │                   │
│           │ HTTPS/Webhook                         │ HTTPS/API        │
│           │ (Inbound & Outbound)                  │                   │
│           │                                        │                   │
│  ┌────────▼────────────────────────────────────────▼──────────────┐  │
│  │              Your Backend Server                               │  │
│  │  (Docker Container / VM)                                       │  │
│  │  • Node.js Runtime                                             │  │
│  │  • Express.js Server (Port 3001)                               │  │
│  │  • WhatsApp Integration Code                                   │  │
│  │                                                                │  │
│  │  ┌──────────────────────────────────────────────────────────┐  │  │
│  │  │  /api/whatsapp/webhook (HTTPS)                          │  │  │
│  │  │  /api/whatsapp/conversations/* (Protected)              │  │  │
│  │  │  /api/appointments/* (Existing - reused)                │  │  │
│  │  │  ... (other existing endpoints)                         │  │  │
│  │  └──────────────────────────────────────────────────────────┘  │  │
│  │                                                                │  │
│  └────────┬───────────────────────────────────────────────────────┘  │
│           │                                                           │
│           │ SQL                                                       │
│           ▼                                                           │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Database Server                                   │  │
│  │  • Connection Pooling (5-10 connections)                      │  │
│  │  • New WhatsApp Tables                                        │  │
│  │  • Existing Appointment Tables                                │  │
│  │  • Indexes on frequent queries                                │  │
│  │  • Daily Backups                                              │  │
│  │  • Replication (Optional)                                     │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  Monitoring & Logging                                         │  │
│  │  • Error tracking (Sentry/LogRocket)                         │  │
│  │  • Performance monitoring (DataDog/New Relic)                │  │
│  │  • Log aggregation (ELK/CloudWatch)                          │  │
│  │  • Alerting (PagerDuty/Opsgenie)                             │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

## Security Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                      Security Layers                             │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Layer 1: Network Security                                      │
│  ├─ HTTPS/TLS (all endpoints)                                   │
│  ├─ HSTS Headers (Strict-Transport-Security)                   │
│  └─ CORS (configured for frontend origin)                      │
│                                                                  │
│  Layer 2: Request Authentication                                │
│  ├─ Twilio Signature Validation (on webhook)                    │
│  ├─ JWT Token Validation (on admin endpoints)                   │
│  ├─ Rate Limiting (global + auth-specific)                      │
│  └─ CSRF Protection (form submissions)                          │
│                                                                  │
│  Layer 3: Application Security                                  │
│  ├─ Input Validation (Zod schemas)                              │
│  ├─ SQL Injection Prevention (Prisma ORM)                       │
│  ├─ XSS Prevention (parameterized queries)                      │
│  ├─ Password Hashing (bcryptjs)                                 │
│  └─ Secrets Management (environment variables)                  │
│                                                                  │
│  Layer 4: Data Security                                         │
│  ├─ Database Encryption (SSL connection)                        │
│  ├─ Field-Level Encryption (if needed)                          │
│  ├─ Audit Logging (conversation history)                        │
│  └─ Data Retention Policy (30-day message history)              │
│                                                                  │
│  Layer 5: API Security                                          │
│  ├─ Helmet.js Headers (CSP, X-Frame-Options, etc)              │
│  ├─ Error Handling (no sensitive info in errors)                │
│  ├─ Timeout Protection (3-second Twilio limit)                  │
│  └─ Dependency Scanning (npm audit)                             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## Key Design Decisions

### 1. **Stateful Conversation Management**
- **Decision**: Store conversation state in database
- **Rationale**: Allows conversation continuity, persistence across server restarts, and admin oversight
- **Trade-off**: Slightly higher latency vs. simplicity and durability

### 2. **Limited AI Context Window**
- **Decision**: Keep conversation history to last 20 messages
- **Rationale**: Cost optimization while maintaining context, prevents token limit issues
- **Trade-off**: Very long conversations may lose early context

### 3. **JSON Context Storage**
- **Decision**: Store extracted entities as JSON in conversation context
- **Rationale**: Flexibility for future enhancements, easy to inspect
- **Trade-off**: No strong schema validation at database level (still validated in app)

### 4. **Separate Phone Mapping Table**
- **Decision**: Create WhatsAppBusinessPhone table for phone → business mapping
- **Rationale**: Allows multiple WhatsApp numbers per business (future), clean foreign key
- **Trade-off**: Extra join for phone lookup (minimal performance impact)

### 5. **Webhook Always Returns 200**
- **Decision**: Always return HTTP 200 to Twilio, even on errors
- **Rationale**: Prevents Twilio retries, allows graceful degradation
- **Trade-off**: Lost messages must be monitored separately

### 6. **OpenAI for Intent Recognition**
- **Decision**: Use GPT-4o-mini by default for intent extraction
- **Rationale**: Cost-effective, accurate, handles various natural language patterns
- **Trade-off**: Requires API key, potential latency, API dependency

### 7. **additive Architecture**
- **Decision**: No modifications to existing tables or services
- **Rationale**: Zero risk to existing system, easy rollback
- **Trade-off**: Some code duplication with existing appointment service calls

---

## Performance Characteristics

```
Operation                              Expected Time    Limiting Factor
─────────────────────────────────────────────────────────────────────
Webhook reception                      10ms             Network
Twilio signature validation            5ms              Cryptography
Database conversation lookup           20ms             Database index
AI intent extraction                   500-1500ms       OpenAI API latency
Slot availability check                50-200ms         Database query
Appointment creation                   100-300ms        Database write
Response generation                    300-1000ms       OpenAI API latency
Twilio message sending                 100-500ms        Twilio queue
─────────────────────────────────────────────────────────────────────
Total Round Trip Time                  ~1.5-3.5 sec     OpenAI (2 calls)
Twilio Timeout Limit                   3 seconds        Hard limit
```

---

## Scalability Considerations

```
Load Level          Strategies                          Infrastructure
─────────────────────────────────────────────────────────────────────
< 100 conversations Node.js single instance              1 container
  per day          Basic PostgreSQL                      1 database

100-1000            Node.js cluster (2-4 instances)      Load balancer
  conversations    Connection pooling                    2-4 containers
  per day          Database replication (optional)       Database + replica

1000+ conversations Horizontal scaling (K8s)             K8s cluster
  per day          Redis caching (conversation state)   Message queue
                   Database sharding                     Multiple databases
                   CDN for static assets
```

---

This architecture provides a scalable, secure, and maintainable integration of WhatsApp Business API with your existing appointment booking system.
