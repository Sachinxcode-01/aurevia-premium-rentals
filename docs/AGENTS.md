# 04. Agents Guide — AI Coding Agent Rules & Tooling

This document defines mandatory operational rules, boundaries, and verification workflows for AI coding agents working in the **AUREVIA Premium Rentals** repository.

---

## 1. Non-Negotiable Principles

1. **Strict Visual Design Preservation**
   - Do **not** alter colors, CSS theme tokens (`src/app/globals.css`), fonts (`Playfair Display`, `Inter`), layouts, branding, or existing animations unless explicitly instructed by the user.
   - Reuse existing components, glass surface classes, and motion wrappers.

2. **Truthfulness & Zero Fabrication**
   - Never fabricate equipment stock, customer reviews, testimonials, ratings, inspection approvals, serial numbers, or business statistics.
   - Availability checks (`src/lib/services/availabilityEngine.ts`) must always fail closed (`available: false`) on uncataloged items, invalid dates, or errors.
   - Manifests (`CallsheetManifestClient.tsx`) must initialize as `Draft` with `Pending Inspection` and blank signatures unless populated from an authenticated booking.

3. **Server-Authoritative Security**
   - Never trust client-submitted prices, totals, discounts, or user roles.
   - Always validate authorization with `verifyApiAuth()` (`src/lib/auth/rbac.ts`) and verify ownership (`booking.profile_id === user.id`) before mutating or returning private records.
   - Never interpolate raw user strings into PostgREST `.or()` filters (use `isSafeIdentifier()` from `src/lib/security/sanitize.ts`) or into HTML emails (use `escapeHtml()`).
   - Never expose `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, or `CRON_SECRET` in client bundles or logs.

4. **Centralized Configuration & Currency**
   - Read studio locations, hours, contact numbers, deposit rules, and fee policies from `BUSINESS_CONFIG` (`src/config/business.ts`).
   - Format all prices in INR using `formatINR()` (`src/lib/utils/currency.ts`) and compute dates in `Asia/Kolkata` (`getTodayIST()`).

---

## 2. Repository Boundaries & Key Files

| Area | Path | Agent Rules |
|---|---|---|
| **Main App** | `src/` | Next.js 16 App Router; remember `route.ts` files must only export HTTP handlers (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, etc.). |
| **Admin Portal** | `admin/src/` | Keep API contracts and RBAC roles synchronized with `src/app/api/v1/admin/*`. |
| **Database Migrations** | `supabase/migrations/` | Additive migrations only. Never destroy production data or weaken `trg_prevent_role_escalation`. |
| **Tests** | `tests/*.test.mjs` | Runs directly under Node.js (`node --test`). Pure utilities imported by `.test.mjs` must avoid `@/` path aliases or keep dynamic imports guarded. |
| **Environment Files** | `.env.example`, `.env.local` | Never commit `.env.local` or real credentials. Only update `.env.example` with placeholder variable names. |

---

## 3. Allowed Tools & External Integration Rules

- **Database Access**: Use `createServiceSupabaseClient()` only in server-side route handlers / actions after `verifyApiAuth()` or trusted webhook/cron authentication. Use `createServerSupabaseClient()` for user-scoped SSR/session calls.
- **Payments**: Use Razorpay server SDK only in `/api/create-order`, `/api/v1/payments/order`, `/api/create-penalty-order`, `/api/admin/refund`, and `/api/admin/penalty-link`. Never confirm bookings from client callbacks alone.
- **Notifications**: Use `src/lib/email/mailer.ts` and `src/lib/services/notificationService.ts`; escape all user-supplied content before HTML rendering.
- **Database Operations**: Never run destructive SQL (`DROP TABLE`, `TRUNCATE`, un-scoped `DELETE`) without explicit user authorization.

---

## 4. Mandatory Verification Workflow

Before concluding any code change, agents MUST execute and verify:

```bash
# 1. Type checking (Main App)
npm run typecheck

# 2. Linting (must pass with 0 errors)
npm run lint

# 3. Automated unit tests
npm test

# 4. Admin Portal type checking
cd admin && npm run typecheck

# 5. Production build (before releases or routing/config changes)
npm run build
```

Rules for reporting:
- Only report checks as passing if they were executed **after the final edit** and observed exiting with code `0`.
- Explicitly disclose any skipped checks, external credential blockers (e.g., live Supabase/Razorpay sandbox), or unverified runtime behaviors.
