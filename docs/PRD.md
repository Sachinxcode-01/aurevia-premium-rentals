# 01. Product Requirements Document (PRD) — AUREVIA Premium Rentals

## 1. Executive Summary & Problem Statement

Independent filmmakers, commercial directors, wedding cinematographers, and content creators in Karnataka (Gadag, Hubli, Dharwad, Belagavi, Bengaluru) face two major friction points when renting cinema hardware:
1. **High Capital Lock-up**: Traditional rental houses require ₹30,000–₹50,000 in upfront security deposits per body/lens kit.
2. **Opaque Availability & Technical Uncertainty**: Static spreadsheets, manual WhatsApp quoting, unverified sensor/shutter condition, and lack of accurate pre-production planning tools (FOV, power, media bitrate) delay shoots and risk double bookings.

**AUREVIA Premium Rentals** solves this through a **Zero-Deposit (KYC-Verified)**, concurrency-safe digital rental vault combining live inventory availability, server-authoritative INR pricing, Razorpay checkout, Pelican flight-case handover/return verification, and interactive filmmaker planning utilities.

---

## 2. Target Personas

| Persona | Primary Goals | Key Features Used |
|---|---|---|
| **Filmmaker / Cinematographer / Creator** | Check live dates, plan lens/power/media needs, complete Digital KYC, book & pay online, track pickup OTP & return settlement. | Explore Catalogue (`/explore`), Gear Detail (`/gear/[slug]`), Production Packages (`/packages`), Filmmaker Tools (`/tools/*`), AI Concierge, Checkout (`/checkout`), Dashboard (`/dashboard`). |
| **Vault Operations & Dispatch Staff** | Verify customer KYC, assign physical unit serial numbers, confirm pickup OTP handover, run post-rental Pelican return inspection, log maintenance. | Staff Handover Terminal (`/verify/booking`), Return Terminal (`/return/booking`), Admin Portal (`admin/`). |
| **Platform Administrator / Owner** | Manage fleet catalog, inventory units, pricing/coupons, refunds, GST reports, customer support tickets, and staff roles. | Admin Portal (`admin/`), `/api/v1/admin/*`, `/api/admin/refund`, `/api/admin/reports`. |

---

## 3. Core Business Configuration & Policies

Authoritative values live in [`src/config/business.ts`](../src/config/business.ts):
- **Primary Studio Vault**: Javalli Galli, Gadag Main Road, Gadag, Karnataka 582101, India.
- **Service Hubs**: Gadag, Hubli, Dharwad, Belagavi, Bengaluru (plus serviceable Karnataka cities).
- **Operating Hours**: Monday – Sunday, `07:00 AM – 10:00 PM IST` (`Asia/Kolkata`).
- **Currency**: `INR` (`₹`), formatted via `formatINR` (`en-IN`).
- **Security Deposit Policy**: `₹0` security deposit for KYC-verified renters on standard equipment; refundable deposit shown transparently when applicable.
- **Cancellation Tiers**:
  - `> 48 hours` before pickup: Full refund or 100% future rental credit.
  - `24–48 hours` before pickup: 50% refund or 100% future credit.
  - `< 24 hours` before pickup: Non-refundable.
- **Late Returns**: 1-hour complimentary grace period; unauthorized delays billed per late-fee rules (`₹150/hr` up to 4 hours, or daily rate thereafter).
- **Taxation**: 18% GST (`9% CGST + 9% SGST` intra-state / `18% IGST` inter-state) on taxable rental services; security deposits are tax-exempt.

---

## 4. Functional Requirements

### 4.1 Catalogue, Inventory & Availability
- Distinguish **Catalog Products** (`products`) from **Physical Equipment Units** (`inventory_units`) tracked by serial number, condition, and status (`available`, `maintenance`, `damaged`, `decommissioned`).
- Live availability checks (`checkProductAvailability`) must fail closed on uncataloged IDs, invalid dates, maintenance/damaged units, `availability_blocks`, and overlapping active bookings.
- Calendar UI (`AvailabilityCalendar.tsx`) must initialize in `Asia/Kolkata`, disable past dates, and prevent selecting ranges that span booked dates.

### 4.2 Transaction-Safe Booking, Cart & Pricing
- Single-item, multi-item, and production package bookings.
- **Server-authoritative pricing** (`pricingService.ts`): never accept client-submitted item prices or payable totals.
- Promotional coupons (`couponService.ts`) validated server-side against active status, expiry, minimum booking amount, and usage limits.
- Booking extension requests (`POST /api/v1/bookings/extend`) require authenticated ownership or staff role and live availability verification for the extension window.

### 4.3 Payments, Refunds & Invoicing
- Razorpay order creation (`POST /api/create-order`, `POST /api/v1/payments/order`) calculated strictly from database product tariffs and booking records.
- HMAC-SHA256 signature verification (`POST /api/verify-payment`) and constant-time Razorpay webhook verification (`POST /api/webhooks/razorpay`) with database-backed idempotency (`processed_events`).
- GST-compliant invoice generation (`gst-calculator.ts`, `pdfGenerator.ts`) and staff-authorized refund processing (`POST /api/admin/refund`).

### 4.4 Digital KYC & Customer Accounts
- Customer authentication via Supabase Auth (Email/Password, Google OAuth, optional MFA).
- Privacy-first KYC submission (`POST /api/v1/kyc`): accepts Aadhaar, PAN, Driving Licence, College ID, or Passport; validates MIME type, file size (≤ 15 MB), and document paths; enforces strict tenant isolation (`profile_id === user.id` unless staff/admin).

### 4.5 Filmmaker Utilities & AI Gear Concierge
- **Lens & Sensor Lab** (`/tools/lens-match`, `/tools/sensor-simulator`): verified sensor dimensions, crop factor, spherical & anamorphic horizontal FOV (`2 × atan((W × squeeze) / (2 × f))`), depth of field, and image circle coverage checks.
- **Power & Media Calculator** (`/tools/power-media-calculator`): Wh capacity, 90% conversion efficiency, 20% safety buffer, bitrate scaling by FPS, decimal (`GB`/`TB`) vs binary (`GiB`/`TiB`) storage, INR accessory rates.
- **Rig Configurator** (`/tools/rig-builder`): mount/flange compatibility, matte box diameter check, ergonomic weight class, power runtime, INR rates.
- **Manifest & Callsheet Generator** (`/tools/callsheet-manifest`): Draft Mode (`Pending Inspection`, blank signatures) vs authenticated booking mode loaded from `/api/v1/bookings`.
- **AURA AI Concierge** (`/api/chat`, `/api/chat/availability`): catalog-grounded, rate-limited, prompt-injection-guarded recommendations with deterministic fallback.

---

## 5. Non-Functional Requirements

- **Security**: RBAC (`customer`, `staff`, `admin`, `super_admin`), RLS privilege-escalation trigger on `profiles`, strict CORS allowlist (`src/proxy.ts`), rate limiting (`src/lib/security/rateLimit.ts`), HTML entity escaping (`escapeHtml`), safe identifier checks (`isSafeIdentifier`), and zero hardcoded secrets.
- **Performance Targets**: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1, Lighthouse 95+ across Performance, Accessibility, Best Practices, and SEO.
- **Accessibility & SEO**: Semantic HTML, keyboard focus indicators, `robots.ts` excluding private dashboards/APIs, dynamic `sitemap.ts`, and JSON-LD structured data on product pages.
