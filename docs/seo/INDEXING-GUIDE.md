# AUREVIA Indexing, Search Console, Local SEO & Monitoring Guide

## 1. Automated Verification & Endpoints Built into the Repo
- **Dynamic Robots:** `GET /robots.txt` (via `src/app/robots.ts`)
- **Dynamic Sitemap:** `GET /sitemap.xml` (via `src/app/sitemap.ts`, `revalidate = 3600`)
- **Experimental AI Resource Index:** `GET /llms.txt` (via `src/app/llms.txt/route.ts`)
- **IndexNow Webhook:** `POST /api/seo/indexnow` (authenticated via `CRON_SECRET` or admin RBAC; requires `INDEXNOW_KEY` env var)
- **Preview & Private Protection:** `src/proxy.ts` sets `X-Robots-Tag: noindex, nofollow` on all private routes (`/dashboard`, `/cart`, `/checkout`, `/booking`, `/kyc`, `/verify`, `/return/booking`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/api/*`) and on Vercel preview/non-canonical deployments.

## 2. Owner Actions Required Outside the Repository

### A. Google Search Console (GSC)
1. Confirm `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` matches your GSC property verification token (currently `google2af6b85353900719`, plus `public/google2af6b85353900719.html` exists).
2. Submit `https://aurevia-premium-rentals.vercel.app/sitemap.xml` under **Indexing → Sitemaps**.
3. Use **URL Inspection** to verify live rendering of `/`, `/explore`, `/gear/canon-eos-r5`, `/categories/mirrorless-cameras`, `/locations/gadag`, `/faq`, and `/guides/camera-rental-guide-gadag`.
4. Monitor **Core Web Vitals**, **Page Indexing** (verify private routes stay excluded), and **Enhancements → Product / FAQ / Breadcrumbs** reports.

### B. Bing Webmaster Tools & IndexNow
1. Verify `https://aurevia-premium-rentals.vercel.app` in Bing Webmaster Tools (via `NEXT_PUBLIC_BING_VERIFICATION` env var or GSC import).
2. Generate an IndexNow API key, set `INDEXNOW_KEY` in Vercel environment variables, and place `<INDEXNOW_KEY>.txt` in `public/` containing the key string so `POST /api/seo/indexnow` is accepted by Bing/Yandex.

### C. Google Analytics 4 (Consent-Gated)
1. Set `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-...` in Vercel environment variables.
2. `WebVitalsReporter` automatically loads GA4 only after the visitor consents to Analytics cookies in `CookieConsentBanner`, and tracks `equipment_view`, `equipment_search`, `whatsapp_click`, `rental_enquiry`, `booking_initiated`, `ai_referral_detected`, `organic_search_landing`, and `web_vital` metrics without PII.

### D. Google Business Profile (Local SEO)
1. Claim or verify **AUREVIA Premium Rentals** at `Javalli Galli, Gadag Main Road, Gadag, Karnataka 582101` (match exact NAP from `src/config/business.ts`).
2. Primary category: **Camera Store** or **Photography Service** / **Audio Visual Equipment Rental Service** (select the exact equipment rental category available in India).
3. Service areas: Add **Gadag**, **Hubballi**, **Dharwad**, **Belagavi**, and **Bengaluru** (do not create separate physical addresses outside Gadag).
4. Set opening hours to **Monday – Sunday, 07:00 AM – 10:00 PM**.
5. Upload genuine photographs of the Gadag Studio Vault, Pelican cases, and calibrated camera bodies.

## 3. GEO & AEO Monitoring Cadence
- Monthly check of query citations in ChatGPT Search, Perplexity, Google AI Overviews, and Microsoft Copilot for `"camera rental in Gadag"`, `"Canon EOS R5 rental Gadag"`, and `"zero deposit camera rental Karnataka"`.
- Keep `/llms.txt`, `src/lib/seo/faq-data.ts`, and `src/lib/seo/guides-data.ts` updated whenever new camera bodies, cinema lenses, or delivery cities are added to Supabase.
