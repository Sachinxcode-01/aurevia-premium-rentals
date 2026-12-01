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
  - Created `src/lib/security/sanitize.ts` (`escapeHtml`, `isSafeIdentifier`, `ALLOWED_KYC_DOC_TYPES`).
  - Hardened `availabilityEngine.ts` (fail-closed, maintenance/damaged/retired exclusion, `availability_blocks`), `api/v1/gear/route.ts` (category/brand/search/sort/pagination), `api/v1/availability/route.ts`, `api/v1/bookings/route.ts`, `api/v1/bookings/extend/route.ts`, `api/bookings/return/route.ts`, `api/bookings/verify/route.ts`, `api/create-order/route.ts`, `api/v1/payments/order/route.ts`, `api/create-penalty-order/route.ts`, `api/verify-penalty-payment/route.ts`, `api/enquiries/route.ts`, `api/reviews/route.ts`, `api/kyc/verify-doc/route.ts`, `api/v1/kyc/route.ts`, `api/admin/refund/route.ts`, `api/chat/availability/route.ts`, and `src/app/robots.ts`.

---

## 3. Verification Evidence (Post-Final Edit)

| Check | Command | Result |
|---|---|---|
| TypeScript (Main App) | `npm run typecheck` | **Passed** (0 errors) |
| ESLint (Main App) | `npm run lint` | **Passed** (0 errors, 0 warnings) |
| Unit Tests | `npm test` (`node --test tests/*.test.mjs`) | **Passed** (**93/93** tests across 10 suites) |
| Production Build | `npm run build` | **Passed** (Next.js 16.2.10, 89 routes compiled) |
| TypeScript (Admin App) | `cd admin && npm run typecheck` | **Passed** (0 errors) |

---

## 4. Implementation Status Checklist

| Area | Status | Notes |
|---|---|---|
| Design & Layout Preservation | **Completed & Verified** | Zero color, font, layout, or animation changes |
| Centralized Business Config | **Completed & Verified** | `src/config/business.ts` + `src/lib/utils/currency.ts` |
| Booking Calendar (IST & Past Dates) | **Completed & Verified** | `AvailabilityCalendar.tsx` |
| INR Pricing in Filmmaker Tools | **Completed & Verified** | `PowerMediaClient.tsx`, `RigBuilderClient.tsx`, data files |
| Manifest Generator Cleanup | **Completed & Verified** | Draft vs Authenticated Booking, no demo signatures |
| Filmmaker Tool Formulas & Tests | **Completed & Verified** | Anamorphic HFOV, Power/Media efficiency & binary/decimal units |
| API Auth, IDOR & Rate Limiting | **Completed & Verified** | All critical booking, payment, KYC, review, and enquiry routes |
| Fail-Closed Availability Engine | **Completed & Verified** | `availabilityEngine.ts` + unit tests |
| Live Supabase & Razorpay Sandbox E2E | **Blocked / External** | Requires live Supabase project & Razorpay test keys in deployment env |
| Lighthouse & Visual Regression | **Not Run Locally** | Requires running browser audit against deployed staging URL |

---

## 5. Required Environment Variables & Deployment / Rollback

- **Required Env Vars** (see `.env.example`):
  - `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_ADMIN_URL`
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  - `CRON_SECRET`, `ADMIN_SEED_SECRET`, `NEXT_PUBLIC_CONCIERGE_WHATSAPP`
- **Deployment**: `vercel.json` does not disable Vercel's default `main` production branch auto-promotion, so pushing to `main` automatically deploys and routes production traffic. Gate production traffic before rollout (either complete Supabase migrations against the target database prior to merging/pushing to `main`, or disable Auto-Promote in Vercel Project Settings and promote only after migrations finish). For database migrations, use tracked migration execution (`supabase db push` / `supabase migration up` backed by `supabase_migrations.schema_migrations`) so only unapplied migrations run—do **not** blindly replay all `supabase/migrations/*.sql` files, as several existing files contain non-idempotent `CREATE POLICY` statements without `DROP POLICY IF EXISTS`.
- **Rollback**: Revert to the previous Vercel deployment in the Vercel Dashboard or run `git revert <commit>` and push to `main`. Database migrations are additive; avoid destructive rollbacks on production tables without a verified backup (`npm run db:backup`).
