# AUREVIA Keyword, Entity, GEO & AEO Strategy

## 1. Core Brand & Local Entity Positioning
- **Canonical Entity:** AUREVIA Premium Rentals (operated by Prem Mundargi)
- **Primary Physical Location:** AUREVIA Studio Vault, Javalli Galli, Gadag Main Road, Gadag, Karnataka 582101, India
- **Verified Dispatch Areas:** Gadag (pickup + delivery), Hubballi/Hubli, Dharwad, Belagavi, Bengaluru

## 2. Intent-Mapped Keyword Architecture

| Funnel / Intent | Primary Target Queries | Target Route |
|---|---|---|
| Homepage (Primary Local Commercial) | `camera rental in Gadag`, `camera rental Gadag Karnataka`, `DSLR camera rent Gadag`, `AUREVIA Premium Rentals` | `/` |
| Catalog Discovery | `rent cameras Gadag`, `camera equipment hire Karnataka`, `mirrorless camera rental` | `/explore` |
| Product Transactional | `Canon EOS R5 rental Gadag`, `Nikon Z8 rental Gadag`, `Canon R5 rent per day price` | `/gear/[slug]` |
| Category Commercial | `mirrorless camera rental Gadag`, `cinema camera rental Karnataka`, `camera lens rental Gadag`, `gimbal stabilizer rental`, `studio lighting rental Gadag` | `/categories/[slug]` |
| Local Service Area | `camera rental Hubballi`, `camera rental Hubli`, `camera rental Dharwad`, `camera rental Belagavi`, `camera rental delivery Bengaluru` | `/locations/[city]` |
| Packages & Multi-Day | `cinema camera package rental`, `wedding photography camera kit rental`, `weekly camera rental rates` | `/packages` |
| Educational / Comparison (GEO + AEO) | `Canon EOS R5 vs Nikon Z8`, `wedding camera checklist`, `camera rental guide Gadag`, `how to choose camera lenses` | `/guides/[slug]` |
| Answer-First Policy Queries (AEO) | `rent camera without security deposit`, `documents required for camera rental`, `doorstep camera delivery Karnataka` | `/faq`, `/rental-process` |

## 3. GEO (Generative Engine Optimization) Principles Applied
1. **Server-Rendered Factual Clarity:** Pricing (`₹799/day`, `₹4,999/week`, `18% GST`), KYC zero-deposit eligibility, cancellation windows (`48h` full / `24h` 50%), operating hours (`07:00 AM – 10:00 PM IST`), and studio pickup location are rendered directly in SSR HTML.
2. **No Fabricated Claims:** Removed unverified `24/7` claims, removed fabricated `Mumbai Flagship Hub` reference, removed hardcoded hero review averages when unbacked, and avoided fake branch addresses outside Gadag.
3. **Crawler Access Separation:** Search and AI retrieval bots (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `ChatGPT-User`) are allowed on public routes, while AI model training crawlers (`GPTBot`, `CCBot`, `Google-Extended`, `Bytespider`) are governed separately in `src/app/robots.ts`.
4. **Experimental `llms.txt`:** Served dynamically at `/llms.txt` summarizing verified business rules, active catalog items, categories, locations, and guides.
