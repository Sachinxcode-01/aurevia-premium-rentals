# 02. Design System — AUREVIA Premium Rentals

> **Strict Design Preservation Rule:** The live AUREVIA aesthetic is **Obsidian Dark + Champagne Gold + Ivory** as implemented in [`src/app/globals.css`](../src/app/globals.css) and [`src/app/layout.tsx`](../src/app/layout.tsx). Do not replace it with the legacy light draft in `design-system/aurevia/MASTER.md`.

---

## 1. Brand Identity & Aesthetic Direction

- **Brand**: `AUREVIA` / `AUREVIA Premium Rentals`
- **Mood**: Cinematic, precision-engineered luxury optical vault; high-contrast dark surfaces with warm metallic champagne gold accents and subtle glassmorphism.
- **Visual Assets**:
  - Interactive 3D Canon EOS R5 showroom (`src/components/three/CameraShowroom.tsx`)
  - Scroll-driven sequence (`src/components/cinematic/CanonScrollSequence.tsx`)
  - Ambient spotlight & film-grain overlays (`.film-grain`, `.gold-glow`, `.ambient-spotlight`, `.cinematic-vignette`)

---

## 2. Color Tokens (Tailwind v4 `@theme`)

Defined in [`src/app/globals.css`](../src/app/globals.css):

| Token | Hex / Value | Usage |
|---|---|---|
| `--color-obsidian` / `--background` | `#080808` | Primary page background |
| `--color-rich-black` | `#0D0D0E` | Elevated sections and alternating bands |
| `--color-charcoal` | `#171719` | Cards, panels, and featured surfaces |
| `--color-gold-champagne` | `#D8B36A` | Primary CTAs, active borders, focus outlines, highlights |
| `--color-gold-warm` | `#B98A43` | Hover states on primary gold actions |
| `--color-ivory` / `--foreground` | `#F5F1E8` | Primary headings and body text |
| `--color-muted-gray` | `#9A9995` | Secondary descriptions, labels, metadata |
| `--color-glass-border` | `rgba(255, 255, 255, 0.08)` | Subtle borders on dark glass panels |
| `--color-gold-border` | `rgba(216, 179, 106, 0.25)` | Emphasized gold-accented containers |

**Status Semantic Colors** (Tailwind utilities):
- Available / Verified / Success: `emerald-400` / `emerald-500`
- Pending / Warning / Inspection: `amber-400`
- Booked / Error / Overdue: `rose-400` / `rose-500`
- Technical Telemetry / Optics: `cyan-300` / `cyan-400`

---

## 3. Typography

Configured via `next/font/google` in [`src/app/layout.tsx`](../src/app/layout.tsx):

| Role | Font Family | CSS Variable | Usage |
|---|---|---|---|
| **Display / Editorial Headings** | `Playfair Display` | `--font-playfair` (`--font-serif` / `.serif-heading`) | Hero titles, section headings (`font-light`), brand luxury statements |
| **UI & Body Copy** | `Inter` | `--font-inter` (`--font-sans`) | Descriptions, form labels, body copy, navigation |
| **Technical / Telemetry / Prices** | System Monospace | `font-mono` | Eyebrow kickers (`text-[10px] uppercase tracking-[0.25em]`), serial numbers, INR rates, specs, dates |

---

## 4. Surfaces, Buttons & Motion

### Surface Classes (`src/app/globals.css`)
- **`.glass-panel`**: `linear-gradient(145deg, rgba(24, 24, 26, 0.76), rgba(10, 10, 11, 0.68))` with `backdrop-filter: blur(12px)` and `1px solid rgba(255, 255, 255, 0.08)`.
- **`.glass-panel-gold`**: Warm dark gradient with `backdrop-filter: blur(16px)` and `1px solid rgba(216, 179, 106, 0.2)`.
- **`.premium-surface`**: Isolated elevation with top hairline inset (`--surface-highlight`) and deep ambient shadow.

### Button Classes (`src/app/globals.css`)
- **`.btn-primary`**: Champagne gold fill (`#D8B36A`), obsidian bold uppercase text (`#080808`), warm gold hover (`#B98A43`).
- **`.btn-secondary`**: Subtle translucent dark fill (`rgba(255, 255, 255, 0.04)`), ivory text, gold border on hover.
- **`.btn-ghost`**: Transparent background, muted gray text, gold hover tint.

### Motion & Interaction Rules
- **Expo Easing**: `--motion-expo: cubic-bezier(0.16, 1, 0.3, 1)` for interactive controls and section reveals (`.reveal-section`).
- **Tactile Feedback**: `:where(button, [role="button"]):active { transform: scale(0.98); }`.
- **Keyboard Focus**: `:where(a, button, summary, input, select, textarea):focus-visible` uses a `2px solid #D8B36A` outline with `4px` offset.

---

## 5. Layout, Spacing & Formatting Conventions

- **Layout Rhythm**: `--section-space: clamp(5rem, 8vw, 8rem)`, `--content-gutter: clamp(1.5rem, 4vw, 3rem)`, centered `max-w-7xl` containers.
- **Currency Formatting**: Always format rental amounts in INR via `formatINR()` from `src/lib/utils/currency.ts` (never raw `$` symbols).
- **Date & Timezone**: Display and validate booking dates in `Asia/Kolkata` (`IST`), using `YYYY-MM-DD` for API contracts.
- **Reusable Components**:
  - Navigation: `Navbar`, `Footer`, `CommandPalette`, `StickyMobileCTA`
  - Feedback & Loaders: `useToast`, `SkeletonLoader`, `OnlineStatusBanner`
  - Motion Wrappers: `FadeIn`, `HoverCard`, `MagneticButton`, `PageTransition`, `RevealText`, `Stagger`
  - Gear & Booking: `AvailabilityCalendar`, `GearClientDetails`, `BookingQRCode`
