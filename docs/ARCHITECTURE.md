# 03. System Architecture — AUREVIA Premium Rentals

## 1. High-Level Architecture

AUREVIA consists of two Next.js 16 (App Router + React 19 + TypeScript) applications sharing a unified **Supabase (PostgreSQL + Auth + Storage + Realtime)** backend and **Razorpay** payment gateway:

1. **Customer & Operations Web App (`src/`)**: Public storefront, catalogue, filmmaker tools, booking/checkout, customer dashboard, verification/return terminals, and REST API routes (`/api/*`, `/api/v1/*`).
2. **Staff Administration Portal (`admin/src/`)**: Dedicated operations dashboard for inventory, bookings, KYC approvals, refunds, coupons, staff RBAC, CMS, analytics, and audit logs.

```mermaid
flowchart LR
  Customer["Customer Browser (Next.js 16 SSR/Client)"] --> Proxy["src/proxy.ts (HTTPS, CORS Allowlist, Session Guard)"]
  Admin["Admin Portal (admin/src/)"] --> Proxy
  Proxy --> API["API Routes (/api/* & /api/v1/*)"]
  API --> Services["Domain Services (pricing, availability, coupon, notification)"]
  Services --> Config["src/config/business.ts"]
  API --> Supabase["Supabase (PostgreSQL + RLS + Auth + Storage)"]
  API --> Razorpay["Razorpay Orders & Webhooks (HMAC-SHA256)"]
  API --> Mailer["Nodemailer / SMTP + WhatsApp Links"]
```

---

## 2. Repository Structure

```text
aurevia-premium-rentals-main/
├── src/
│   ├── app/                  # App Router pages & API route handlers
│   │   ├── api/              # Auth, bookings, checkout, cron, health, kyc, reviews, support, webhooks
│   │   ├── api/v1/           # Versioned REST endpoints (gear, availability, bookings, kyc, payments, admin/*)
│   │   ├── explore/          # Catalogue, comparison, recommendations
│   │   ├── gear/[slug]/      # Product detail page with JSON-LD SEO
│   │   ├── tools/            # Rig builder, lens match, sensor simulator, power/media calc, callsheet manifest
│   │   └── ...               # Dashboard, cart, checkout, kyc, verify/booking, return/booking, policy pages
│   ├── config/
│   │   └── business.ts       # Single source of truth for studio locations, hours, fees, policies
│   ├── components/           # UI, cinematic, 3D showroom, booking, chatbot, page clients
│   ├── hooks/                # useCart, useToast, useRealtimeBookings, useInventoryAvailability, useCineAudio
│   └── lib/
│       ├── actions/          # Next.js Server Actions (auth, bookings, mfa, referrals)
│       ├── auth/rbac.ts      # verifyApiAuth, role checks, recordAuditLog
│       ├── db/               # store.ts, mockData.ts, engagementStore.ts
│       ├── security/         # rateLimit.ts, sanitize.ts
│       ├── services/         # availabilityEngine.ts, pricingService.ts, couponService.ts, notificationService.ts
│       ├── supabase/         # client.ts, server.ts, types.ts
│       └── utils/            # currency.ts, dates.ts, gst-calculator.ts, optical-calculator.ts, power-media-calculator.ts, pdfGenerator.ts
├── admin/                    # Next.js 16 staff & admin portal
├── supabase/migrations/      # 13 sequential PostgreSQL schema, index, RLS & security trigger migrations
├── tests/                    # 10 Node test suites (node --test tests/*.test.mjs)
└── docs/                     # PRD, Design System, Architecture, Agents Guide, Production Readiness Report
```

---

## 3. Core Backend Subsystems

### 3.1 Centralized Configuration (`src/config/business.ts`)
Exports `BUSINESS_CONFIG`, `buildWhatsAppUrl()`, and `isServiceableCity()`. All UI pages, API handlers, invoice generators, and AI concierge responses consume this single source for Gadag Vault address, Karnataka hub coverage, `07:00 AM – 10:00 PM IST` operating hours, deposit policy, and fee rules.

### 3.2 Availability & Concurrency (`src/lib/services/availabilityEngine.ts`)
- `checkProductAvailability(productId, startDate, endDate, requestedQuantity, excludeBookingId)` validates identifiers (`isSafeId`), date bounds, and product existence.
- Excludes physical `inventory_units` in `maintenance`, `under_maintenance`, `damaged`, `decommissioned`, `retired`, or `unavailable` states.
- Subtracts overlapping active bookings (all statuses except `cancelled`, `rejected`, `completed`, `returned`) and `availability_blocks`.
- **Fail-closed**: returns `available: false` for uncataloged IDs, malformed identifiers, invalid dates, or database errors.

### 3.3 Server-Authoritative Pricing & Payments
- **Pricing**: `calculateBookingPrice()` in `src/lib/services/pricingService.ts` computes rental days, subtotals, add-ons, coupon discounts (`validateCoupon`), delivery fees, and total payable on the server.
- **Order Creation**: `POST /api/create-order` and `POST /api/v1/payments/order` look up authoritative product/booking amounts from the database and reject uncataloged items or missing amounts.
- **Verification & Webhooks**: `POST /api/verify-payment` and `POST /api/webhooks/razorpay` verify HMAC-SHA256 signatures with `crypto.timingSafeEqual`, validate paid amount against `bookings.total_payable`, and deduplicate events via `processed_events` (`db.checkIdempotency`).

### 3.4 Database Schema & Row-Level Security (`supabase/migrations/`)
Key tables: `profiles`, `addresses`, `brands`, `categories`, `products`, `product_images`, `product_specifications`, `inventory_units`, `product_addons`, `availability_blocks`, `wishlists`, `bookings`, `booking_items`, `booking_addons`, `payments`, `processed_events`, `returns`, `damage_reports`, `refunds`, `reviews`, `coupons`, `referrals`, `kyc_documents`, `maintenance_records`, `support_tickets`, `ticket_replies`, `notifications`, `audit_logs`, `website_settings`, `gear_bundles`.

Security controls:
- `trg_prevent_role_escalation` (`20260907000000_security_role_escalation_guard.sql`) fires `BEFORE INSERT OR UPDATE ON public.profiles` to block self-service role escalation to `staff`, `admin`, or `super_admin`.
- RLS policies isolate customer rows (`auth.uid() = profile_id`) while granting privileged operations through `verifyApiAuth()` + `createServiceSupabaseClient()`.

---

## 4. Security Architecture

1. **Network & Origin (`src/proxy.ts`)**: Forces HTTPS in production; enforces an explicit `trustedOrigins` allowlist for credentialed CORS requests; protects customer routes (`/dashboard`, `/profile`, `/checkout`, `/kyc`, `/notifications`, `/booking`).
2. **HTTP Security Headers (`next.config.ts`)**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
3. **API Auth & Tenant Isolation**: `verifyApiAuth(req, allowedRoles)` validates Supabase JWT + `profiles.role`; operational endpoints (`/api/bookings/return`, `/api/bookings/verify`, `/api/admin/refund`, `/api/v1/admin/*`) enforce staff/admin roles; `/api/v1/bookings/extend` checks ownership or staff role.
4. **Input & Abuse Controls**: `checkRateLimit()` protects order creation, payment verification, KYC, enquiries, reviews, and chat endpoints; `escapeHtml()` prevents HTML injection in transactional emails; `isSafeIdentifier()` prevents PostgREST filter injection.

---

## 5. Automation, Cron & Deployment

- **Cron Jobs**: `/api/cron/booking-ops` (auto-cancels unpaid reservations older than 1 hour, marks overdue rentals) and `/api/cron/reminders` require `Authorization: Bearer <CRON_SECRET>` or `x-cron-secret`.
- **Health Checks**: `/api/health`, `/api/health/database`, `/api/health/email`, `/api/health/payments`, `/api/v1/health`.
- **Deployment**: Hosted on Vercel (`vercel.json`); CI/verification runs `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` (plus `cd admin && npm run typecheck`).
