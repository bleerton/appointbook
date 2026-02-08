# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Multi-tenant appointment platform with 3 packages:
- **backend/** — Express + TypeScript + Prisma (PostgreSQL)
- **admin-dashboard/** — React + Vite + shadcn/ui + Zustand
- **clawdbot-skill/** — WhatsApp booking integration (Twilio + OpenAI)

## Commands

### Backend (`cd backend`)
```bash
npm run dev              # tsx watch src/index.ts (port 3001)
npm run build            # tsc → dist/
npm start                # node dist/index.js
npm run db:generate      # prisma generate
npm run db:push          # prisma db push
npm run db:seed          # tsx prisma/seed.ts
npm run db:studio        # prisma studio GUI
```

### Frontend (`cd admin-dashboard`)
```bash
npm run dev              # vite dev server (port 5173, proxies /api → :3001)
npm run build            # tsc && vite build
npm run preview          # serve production build
```

### Database
```bash
docker-compose up -d postgres    # PostgreSQL 15 on port 5432
npx prisma migrate dev --name <name>  # create migration
npx prisma generate              # regenerate client after schema changes
```

No test framework is configured in either package.

## Architecture

### Multi-Tenancy
Every data query is scoped by `businessId`. Business identified by unique `slug`. Two auth paths: **Owner** (platform super-admin, manages multiple businesses) and **Business User** (ADMIN, RECEPTIONIST, PROFESSIONAL — belongs to one business).

### Backend Structure
```
src/
├── index.ts          # Server startup + job scheduling
├── app.ts            # Express middleware stack (helmet, cors, csrf, rate-limit)
├── config/           # Env var validation + defaults
├── routes/           # 13 route files, mounted in routes/index.ts
├── controllers/      # HTTP handlers (appointments, clients, dashboard, workPeriods)
├── services/         # Business logic (appointment, auth, client, feature-flag, settings, slot, user)
├── middleware/        # auth, csrf, validate, tenant, rate-limit, feature-flag, owner
├── jobs/             # Cron: conversation-cleanup, appointment-reminders, no-show-marker
└── utils/            # pagination.ts helper
```

**Route patterns**: Some routes use controllers (appointments, clients, workPeriods), others have inline handlers (users, settings).

**Validation**: Zod schemas defined in `middleware/validate.ts`, applied via `validate(schema)` middleware.

**Auth flow**: JWT in httpOnly cookies → 15min access token + 7-day refresh token. CSRF token required for state-changing requests. Account lockout after 5 failed attempts.

### Frontend Structure
```
src/
├── App.tsx           # Routes: public booking, owner, business user
├── api/              # Axios modules per resource
│   └── client.ts     # Base axios instance, CSRF injection, token refresh
├── stores/           # Zustand: authStore (user, isOwner, businessId)
├── hooks/            # useAppointments, useAuth, useMediaQuery, useToast
├── pages/            # 13 pages (dashboard, appointments, calendar, clients, etc.)
├── components/
│   ├── ui/           # shadcn/ui primitives
│   ├── layout/       # DashboardLayout, Sidebar, Header
│   ├── roles/        # ReceptionistDashboard, AdminDashboard
│   ├── booking/      # Public booking flow components
│   └── ...           # appointments/, clients/, calendar/, dashboard/
├── types/            # All TypeScript interfaces (PaginatedResponse, Appointment, etc.)
└── lib/utils.ts      # cn(), formatDate(), formatTime(), formatCurrency()
```

**Path alias**: `@/*` → `./src/*`

**API client** (`api/client.ts`): Auto-injects CSRF token, handles 401 with transparent token refresh, queues concurrent refresh requests.

### Data Model (Prisma — 18 models)
Core: `Business`, `User`, `Owner`, `Client`, `Service`, `Appointment`
Scheduling: `WorkPeriod`, `BlockedSlot`, `Settings`
Security: `RefreshToken`, `AuditLog`, `Feature`, `RoleFeature`
WhatsApp: `WhatsAppBusinessPhone`, `WhatsAppConversation`, `WhatsAppMessage`

Roles: `OWNER`, `ADMIN`, `RECEPTIONIST`, `PROFESSIONAL`

Appointment lifecycle: PENDING → CONFIRMED → IN_PROGRESS → COMPLETED | CANCELLED | NO_SHOW

### Feature Flags
Role-feature matrix managed via `Feature` + `RoleFeature` tables. Backend: `requireFeature()` middleware. Frontend: `<FeatureFlagProvider>` context.

## Key Conventions

- **Backend imports**: Use `.js` extensions for local imports in controllers/services (ESM/NodeNext). Middleware imports omit extensions (inconsistent but established).
- **Frontend imports**: Always use `@/` path alias.
- **Services**: Class-based (user) and function-based (appointment, client).
- **Pagination**: Backend returns `{ data: T[], pagination: { page, limit, total, totalPages } }`. Frontend type: `PaginatedResponse<T>`.
- **Background jobs**: try/require pattern for `node-cron`. Per-item error handling.
- **Date formats**: `date-fns` library. Times as `HH:mm` strings, dates as `YYYY-MM-DD`.

## Pre-existing TypeScript Issues (do not fix unless asked)
- `settings.api.ts`: broken `api` import from `./client`
- `CalendarGrid.tsx`: unused `slot` variable (TS6133)
- Backend route files: TS2769 overload errors (AuthRequest vs Express Request)
- `auth.service.ts`: Role type mismatch with Prisma enum

## Default Credentials (from seed)
- Platform Owner: `owner@appointbook.com` / `owner123`
- Admin: `admin@demo-business.com` / `admin123`
- Receptionist: `receptionist@demo-business.com` / `receptionist123`
- Professional: `mike@demo-business.com` / `professional123`
