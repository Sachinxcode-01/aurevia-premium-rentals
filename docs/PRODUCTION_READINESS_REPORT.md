# AUREVIA Premium Rentals — Production Readiness Report

**Date:** 2026-12-01  
**Target Repository:** `aurevia-app` (Next.js 16.2.10 + Supabase + Razorpay + `admin/` portal)  
**Design Preservation:** 100% preserved (no color, typography, layout, branding, or animation changes)

---

## 1. Initial Audit & Confirmed Issues Discovered

1. **Booking Calendar (`AvailabilityCalendar.tsx`)**
   - Hardcoded to August 2026 (`new Date(2026, 7, 1)`), with hardcoded selected dates (`2026-08-18` to `2026-08-21`) and hardcoded booked dates (`2026-08-14`, `2026-08-15`, `2026-08-20`).
   - Past rental dates were not disabled, and range selection did not check for booked dates inside the selected span.

2. **USD Pricing & Formatting in Filmmaker Tools**
   - `RigBuilderClient.tsx` and `PowerMediaClient.tsx` displayed `$` USD currency symbols and USD-scale `pricePerDay` numbers from `rig-builder-data.ts` and `cine-calculator-data.ts`.

3. **Equipment Manifest Generator (`CallsheetManifestClient.tsx`)**
   - Contained hardcoded demonstration data (`REQUIEM FOR DREAMS (Commercial)`, `Christopher Nolan`, `Hoyte van Hoytema, ASC, NSC`, `Marcus Vance`, `AUREVIA-ORD-88492`, `Sept 15 – Sept 18, 2026`, `Stage 4, Pinewood Studios`), a prepopulated QA signature (`Sachin (Head of Optics)`), an incorrect US toll-free support number (`+1 (800) 555-CINE`), and pre-approved inspection statuses (`Passed 100%`, `Verified`).

4. **Business Information Inconsistencies**
   - Conflicting references across pages: Bangalore vs Gadag (`Javalli Galli` vs `Gadag Main Road` vs `UB City Bengaluru` in `gst-calculator.ts`), operating hours (`Mon-Sat 9AM to 7PM` vs `07:00 AM – 10:00 PM IST`), flat-rate `₹799` claims on all equipment, and a duplicate rental process section (`<Timeline />` + inline section 6) on `HomeClient.tsx`, plus an unverified "biometric verification" claim in `Timeline.tsx`.

5. **Equipment & Inventory Accuracy**
   - Generic names (`Canon Camera`, `Nikon Camera`) in `mockData.ts`.
   - Canon EOS R5 shutter speed distinction (12 fps mechanical / 20 fps electronic) was missing.
   - Unverifiable `50+ L-Series Optics` static stat on `HomeClient.tsx`.

6. **Filmmaker Tool Formula Defect**
   - `optical-calculator.ts` used `2 * atan((width / 2) / (focalLengthMm * squeezeFactor))` for anamorphic horizontal FOV, which halved horizontal FOV for 2.0x anamorphic instead of widening it (`2 * atan((width * squeezeFactor) / (2 * focalLengthMm))`).
   - `PowerMediaClient.tsx` lacked explicit power conversion efficiency and decimal vs binary storage unit distinction.

7. **Security, Authorization & Availability Gaps**
   - `POST /api/v1/bookings/extend` lacked authentication, ownership verification, `extraDays` bounds, and availability validation, and auto-set `status: "approved"`.
   - `POST /api/v1/bookings` had an unauthenticated `!bodyProfileId` IDOR bypass, client `unitPrice` fallback, unsafe `.or(...)` PostgREST filter interpolation, and duplicate inline coupon math.
   - `GET /api/bookings/return` and `GET /api/bookings/verify` exposed customer PII and `pickupOTP` without staff authentication.
   - `POST /api/enquiries` lacked rate limiting and HTML-escaped email interpolation.
   - `POST /api/reviews` lacked rate limiting and hardcoded `verifiedRental: true` for anonymous submissions.
   - `POST /api/create-order` had a hardcoded `rzp_live_...` fallback and production demo-order fallback; `POST /api/v1/payments/order` had a client `amount` fallback.
   - `availabilityEngine.ts` failed open (`available: true, stock: 5`) for uncataloged products and DB errors.
   - `login/page.tsx` lacked open-redirect validation on `?redirect=...`.
   - `robots.ts` allowed `Googlebot` on private routes (`/api/`, `/dashboard/`, `/admin/`, `/cart`, `/checkout`, `/kyc`).

8. **Administration Portal Security, RBAC & Data Integrity (`admin/` & `/api/v1/admin/*`)**
   - `admin/src/app/(auth)/admin-login/page.tsx` embedded credential autofill buttons for administrative/staff emails in client-side JavaScript (**critical secret exposure requiring immediate credential rotation**).
   - `admin/src/lib/actions/adminAuth.ts`, `admin/src/app/auth/callback/route.ts`, and `src/lib/auth/rbac.ts` trusted mutable `user_metadata.role` when a `profiles` row was missing; `admin/src/app/auth/callback/route.ts` lacked open-redirect validation on `?next=`.
   - `admin/src/proxy.ts` and `admin/src/lib/auditLogger.ts` contained hardcoded Supabase project URLs and allowed missing env configurations instead of failing closed.
   - `admin/src/lib/actions/referrals.ts` fell back to `MOCK_ADMIN_REFERRALS` without staff RBAC checks.
   - `src/proxy.ts` omitted `https://aurevia-premium-rentals-admin-chi.vercel.app` and local admin origin `http://localhost:3002` from CORS trusted origins.
   - Several admin UI views (`(dashboard)/page.tsx`, `layout.tsx`, `analytics/page.tsx`, `activity/page.tsx`, `bookings/page.tsx`, `calendar/page.tsx`, `profile/page.tsx`, `returns/page.tsx`, `settings/page.tsx`, `reports/page.tsx`) displayed hardcoded demo KPIs, sidebar badge numbers, mock charts, synthetic `"Simulate Event"` audit logs, fabricated defaults (`otp: "8842"`, `4999`, `5000`, `14997`), pre-checked inspection flags, or stale GSTIN/address/phone defaults.
   - `src/app/api/admin/reports/route.ts` lacked `escapeCsvCell` formula-injection sanitization and used permissive non-RBAC auth; `src/app/api/admin/penalty-link/route.ts` trusted unvalidated request `origin` headers and generated mock Razorpay links when gateway keys were absent; `src/app/api/v1/admin/enquiries/route.ts`, `tickets/route.ts`, and `staff/route.ts` interpolated unescaped strings into outbound HTML emails.

---

> [!CAUTION]
> **Mandatory Credential Rotation Action**: Hardcoded credentials previously exposed on the client-side `admin-login` page have been permanently removed from the codebase. Before production launch, the project owner must immediately rotate the Supabase Auth passwords and revoke all active refresh sessions (`signOut`) for any administrative or staff accounts whose emails appeared in prior client code (`premmundargi135@gmail.com`, `sachiii8827@gmail.com`).

---

## 2. Issues Resolved & Functionality Completed

- **Centralized Business & Currency Configuration**:
  - Created `src/config/business.ts` (`BUSINESS_CONFIG`, `buildWhatsAppUrl`, `isServiceableCity`) and `src/lib/utils/currency.ts` (`formatINR`, `getTodayIST`).
  - Updated `AboutClient.tsx`, `RentalProcessClient.tsx`, `ReturnClient.tsx`, `TermsClient.tsx`, `PrivacyClient.tsx`, `HomeClient.tsx`, `Timeline.tsx`, `gst-calculator.ts`, and `chat/route.ts`.
- **Booking Calendar & Route Reliability**:
  - Updated `AvailabilityCalendar.tsx` to initialize in `Asia/Kolkata`, disable past dates, prevent overlapping booked-date spans, and query `/api/v1/availability`.
  - Wrapped `ExploreClient.tsx` product loading in `try/finally` with unmount guard; fixed `GearClientDetails.tsx` `localStorage` SSR hydration mismatch; guarded `login/page.tsx` redirects.
- **Filmmaker Tools**:
  - Converted `cine-calculator-data.ts` and `rig-builder-data.ts` to INR rates and updated `PowerMediaClient.tsx` and `RigBuilderClient.tsx` to use `formatINR`.
  - Created `src/lib/utils/power-media-calculator.ts` with 90% conversion efficiency, 20% safety margin, and decimal (`GB`/`TB`) vs binary (`GiB`/`TiB`) storage metrics.
  - Fixed anamorphic horizontal FOV in `src/lib/utils/optical-calculator.ts`.
  - Rebuilt `CallsheetManifestClient.tsx` to default to an unlinked Draft Manifest with `Pending Inspection` items, empty signature lines, `+91 96869 09048` concierge support, and authenticated booking loading via `/api/v1/bookings`.
- **Security, API & Availability Hardening**:
  - Created `src/lib/security/sanitize.ts` (`escapeHtml`, `escapeCsvCell`, `isSafeIdentifier`, `ALLOWED_KYC_DOC_TYPES`).
  - Hardened `availabilityEngine.ts` (fail-closed, maintenance/damaged/retired exclusion, `availability_blocks`), `api/v1/gear/route.ts` (category/brand/search/sort/pagination), `api/v1/availability/route.ts`, `api/v1/bookings/route.ts`, `api/v1/bookings/extend/route.ts`, `api/bookings/return/route.ts`, `api/bookings/verify/route.ts`, `api/create-order/route.ts`, `api/v1/payments/order/route.ts`, `api/create-penalty-order/route.ts`, `api/verify-penalty-payment/route.ts`, `api/enquiries/route.ts`, `api/reviews/route.ts`, `api/kyc/verify-doc/route.ts`, `api/v1/kyc/route.ts`, `api/admin/refund/route.ts`, `api/chat/availability/route.ts`, and `src/app/robots.ts`.
- **Enterprise Admin Portal Security, RBAC & Live Sync**:
  - Extracted pure role-permission matrix `src/lib/auth/permissions.ts` (re-exported by `src/lib/auth/rbac.ts`) and shared staff role allowlist `admin/src/lib/auth/roles.ts` covering `super_admin`, `business_owner`, `admin`, `operations_manager`, `inventory_manager`, `booking_manager`, `finance_manager`, `verification_officer`, `equipment_technician`, `delivery_staff`, `customer_support`, `content_manager`, `auditor`, and `staff`, strictly rejecting `"customer"` and ignoring mutable `user_metadata.role`.
  - Migrated admin backend endpoints (`/api/v1/admin/{analytics,audit,bookings,cms,coupons,customers,dashboard,enquiries,inventory,kyc,notifications,payments,products,reviews,settings,staff,tickets}`, `/api/admin/reports`, `/api/admin/penalty-link`) to granular `verifyApiPermission(...)` enforcement, PostgREST `isSafeIdentifier` checks, `escapeCsvCell` CSV sanitization, `escapeHtml` outbound email sanitization, and live DB-computed metrics.
  - Hardened `admin/src/app/(auth)/admin-login/page.tsx` (removed autofill credentials, added password reset flow), `admin/src/lib/actions/adminAuth.ts` (rate-limited reset + global device sign-out), `admin/src/app/auth/callback/route.ts` (`getSafeNextPath`), `admin/src/proxy.ts` (fail-closed env check + `Permissions-Policy`/`Strict-Transport-Security`), `admin/src/lib/auditLogger.ts`, `admin/src/lib/actions/referrals.ts`, and `src/proxy.ts` (CORS trusted origin allowlist).
  - Removed synthetic KPIs/badges/charts/mock generators across `admin/src/app/(dashboard)/{page.tsx,layout.tsx,analytics/page.tsx,activity/page.tsx,bookings/page.tsx,calendar/page.tsx,profile/page.tsx,returns/page.tsx,reports/page.tsx,settings/page.tsx}`, aligned settings defaults with `BUSINESS_CONFIG`, and added `tests/admin-rbac-and-security.test.mjs`.

---

## 3. Verification Evidence (Post-Final Edit)

| Check | Command | Result |
|---|---|---|
| TypeScript (Main App) | `npm run typecheck` | **Passed** (0 errors) |
| ESLint (Main App) | `npm run lint` | **Passed** (0 errors, 0 warnings) |
| Unit Tests | `npm test` (`node --test tests/*.test.mjs`) | **Passed** (**103/103** tests across **13** suites, 0 failed/skipped) |
| Production Build (Main App) | `npm run build` | **Passed** (Next.js 16.2.10 Turbopack, 89 static pages + dynamic API routes) |
| TypeScript (Admin App) | `cd admin && npm run typecheck` | **Passed** (0 errors) |
| ESLint (Admin App) | `cd admin && npm run lint` | **Passed** (0 errors, 2 pre-existing `@next/next/no-img-element` warnings in `kyc/page.tsx:244` & `ConditionInspectionModal.tsx:94`) |
| Production Build (Admin App) | `cd admin && npm run build` | **Passed** (Next.js 16.2.10 webpack + `postbuild` `ensure-output-root.mjs`, 25 routes) |

---

## 4. Implementation Status Checklist

| Area | Status | Notes |
|---|---|---|
| Design & Layout Preservation | **Completed & Verified** | Zero color, font, layout, or animation changes |
| Centralized Business Config | **Completed & Verified** | `src/config/business.ts` + `src/lib/utils/currency.ts` + aligned admin defaults |
| Booking Calendar (IST & Past Dates) | **Completed & Verified** | `AvailabilityCalendar.tsx` + `admin/.../calendar/page.tsx` |
| INR Pricing in Filmmaker Tools | **Completed & Verified** | `PowerMediaClient.tsx`, `RigBuilderClient.tsx`, data files |
| Manifest Generator Cleanup | **Completed & Verified** | Draft vs Authenticated Booking, no demo signatures |
| Filmmaker Tool Formulas & Tests | **Completed & Verified** | Anamorphic HFOV, Power/Media efficiency & binary/decimal units |
| Admin Auth, RBAC & API Security | **Completed & Verified** | Fail-closed proxy, granular `verifyApiPermission`, CSRF/CORS, CSV & HTML sanitization |
| Admin Live Metrics & Zero Mock UI | **Completed & Verified** | Dashboard, sidebar counts, analytics, audit activity, bookings, returns, profile |
| Credential Rotation in Supabase | **Action Required** | Owner must rotate previously exposed passwords in Supabase Auth before rollout |
| Live Supabase & Razorpay Sandbox E2E | **Blocked / External** | Requires live Supabase project & Razorpay test keys in deployment env |
| Lighthouse & Visual Regression | **Not Run Locally** | Requires running browser audit against deployed staging URL |

---

## 5. Required Environment Variables & Deployment / Rollback

- **Main App Env Vars** (see `.env.example`):
  - `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_ADMIN_URL`
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  - `CRON_SECRET`, `ADMIN_SEED_SECRET`, `NEXT_PUBLIC_CONCIERGE_WHATSAPP`
- **Admin Portal Env Vars** (see `admin/.env.example`):
  - `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_ADMIN_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, plus optional `NEXT_PUBLIC_BUSINESS_GSTIN` when statutory GST registration is active.
- **Deployment**: `vercel.json` does not disable Vercel's default `main` production branch auto-promotion, so pushing to `main` automatically deploys and routes production traffic. Gate production traffic before rollout (either complete Supabase migrations against the target database prior to merging/pushing to `main`, or disable Auto-Promote in Vercel Project Settings and promote only after migrations finish). For database migrations, use tracked migration execution (`supabase db push` / `supabase migration up` backed by `supabase_migrations.schema_migrations`) so only unapplied migrations run—do **not** blindly replay all `supabase/migrations/*.sql` files, as several existing files contain non-idempotent `CREATE POLICY` statements without `DROP POLICY IF EXISTS`.
- **Rollback**: Revert to the previous Vercel deployment in the Vercel Dashboard or run `git revert <commit>` and push to `main`. Database migrations are additive; avoid destructive rollbacks on production tables without a verified backup (`npm run db:backup`).
