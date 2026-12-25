# System Architecture

**Project:** Shashi Gopal Childcare Platform  
**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · `next-intl` · Motion · GSAP · Supabase

---

## 1. Technology Stack & Compatible Versions

| Layer | Package | Target Version | Rationale |
| :--- | :--- | :--- | :--- |
| Framework | `next`, `react`, `react-dom` | Next.js `15.x` (App Router), React `19.x` | Server Components, `generateMetadata`, streaming, on-demand revalidation |
| Language | `typescript` | `5.x` (`strict: true`) | End-to-end type safety across DB, API, i18n, and UI |
| Styling | `tailwindcss`, `@tailwindcss/postcss` | `4.x` | Zero-runtime CSS utilities, CSS-first `@theme` tokens |
| i18n | `next-intl` | `4.x` | Native App Router `[locale]` routing, server/client translation hooks |
| UI Motion | `motion` | `12.x` | Declarative React transitions, layout animations, `MotionConfig reducedMotion="user"` |
| Scroll Choreography | `gsap` | `3.12+` | `ScrollTrigger` timelines, counter choreography, SVG/path reveals |
| Backend / DB / Auth | `@supabase/supabase-js`, `@supabase/ssr` | `2.x` / `0.6+` | Postgres + RLS, cookie-based SSR auth, Storage for galleries |
| Validation | `zod` | `3.x` | Shared client/server schema validation for forms and admin mutations |
| Icons | `lucide-react` | Latest stable | Tree-shakeable accessible SVG icons |

> **Dependency Discipline:** No heavy component libraries (MUI/Chakra/AntD), no state management libraries (Redux/Zustand) unless strictly needed, and **zero** payment gateway SDKs.

---

## 2. High-Level Directory Structure

```text
src/
├── app/
│   ├── [locale]/                   # Public bilingual routes (en, hi)
│   │   ├── layout.tsx              # Locale provider, fonts, MotionConfig, Header/Footer
│   │   ├── page.tsx                # Unified Home (4 initiatives showcase)
│   │   ├── childcare/              # Shashi Gopal Childcare pages
│   │   ├── akshya-patra/           # Akshya Patra NGO pages
│   │   ├── mission-2040/           # Mission 2040 pages
│   │   ├── health-articles/        # Health awareness articles (+ [slug])
│   │   ├── gallery/                # Filterable cross-initiative gallery
│   │   ├── announcements/          # News & announcements
│   │   ├── contact/                # Hospital contact & Bilaspur location
│   │   └── donate/                 # Dedicated Coming Soon page
│   ├── admin/                      # Protected Admin Panel (outside [locale] or EN/HI toggleable)
│   │   ├── login/page.tsx          # Supabase Auth login
│   │   ├── layout.tsx              # Auth guard + Admin Sidebar
│   │   ├── page.tsx                # Dashboard overview & quick stats
│   │   ├── site-settings/          # Hospital info, official logo, contact, timings
│   │   ├── doctor-profile/         # Dr. Roushan Shukla bio, portrait, qualifications & experience
│   │   ├── publications/           # Research & international medical journal publications
│   │   ├── academics/              # Medical education, residents & fellows mentorship
│   │   ├── articles/               # Health awareness articles CRUD
│   │   ├── announcements/          # News & announcements CRUD
│   │   ├── initiatives/            # Facilities, achievements/certificates, impact stats
│   │   ├── events/                 # Akshya Patra & Mission 2040 events/campaigns
│   │   ├── gallery/                # Media & professional photographs upload (EN/HI captions)
│   │   └── inquiries/              # Volunteer & contact submissions
│   ├── api/                        # Minimal Route Handlers (health, revalidate, public forms)
│   ├── sitemap.ts                  # Dynamic localized XML sitemap
│   └── robots.ts                   # Robots rules (disallow /admin)
├── components/
│   ├── ui/                         # Accessible primitives (Button, Badge, Card, Modal, Input)
│   ├── layout/                     # Navbar, LanguageSwitcher, MobileDrawer, Footer
│   ├── motion/                     # Reusable Motion & GSAP wrappers (Reveal, Counter, Parallax)
│   ├── sections/                   # Initiative-specific modular sections
│   └── admin/                      # Bilingual form fields, image uploader, data tables
├── i18n/
│   ├── routing.ts                  # Locales ['en', 'hi'], defaultLocale 'en', localePrefix 'as-needed'
│   └── request.ts                  # Server message loader
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser client
│   │   ├── server.ts               # Server Component / Action client (cookies)
│   │   └── middleware.ts           # Session refresh helper
│   ├── queries/                    # Typed read queries (cached + revalidated)
│   ├── validators/                 # Zod schemas for public forms & admin CRUD
│   └── sanitize.ts                 # Safe content formatting / sanitization
├── messages/
│   ├── en.json                     # Static UI strings (English)
│   └── hi.json                     # Static UI strings (Hindi)
└── middleware.ts                   # Combined next-intl + /admin Supabase auth guard
```

---

## 3. Routing, i18n & Middleware Flow

1. **Public Routes (`/[locale]/...`)**:
   - `next-intl` configured with `locales: ['en', 'hi']`, `defaultLocale: 'en'`, `localePrefix: 'as-needed'` (so `/` is English and `/hi` is Hindi, or explicit `/en` redirects cleanly).
   - Switching language uses `next-intl`'s `Link` / `useRouter` to preserve the exact current pathname across locales.
2. **Admin Routes (`/admin/...`)**:
   - Excluded from `[locale]` URL prefixing so admin URLs remain clean (`/admin/articles`, `/admin/events`), while the admin UI itself includes an in-app **English / Hindi** interface toggle and **side-by-side bilingual content editors**.
   - `middleware.ts` refreshes the Supabase session cookie and redirects unauthenticated requests to `/admin/login`.
   - Every Server Component and Server Action under `/admin` additionally verifies `auth.getUser()` and checks `profiles.role IN ('admin', 'editor')` on the server.

---

## 4. Database Schema (Supabase Postgres + RLS)

All content tables use explicit `_en` and `_hi` columns for clean SQL querying, strict TypeScript types, and straightforward validation.

### Core Tables
1. **`profiles`** — `id (uuid PK -> auth.users)`, `email`, `full_name`, `role ('admin' | 'editor')`, `created_at`
2. **`site_settings`** (singleton/keyed config) — `key (text PK)`, `value_en (jsonb)`, `value_hi (jsonb)`, `updated_at`
   - Keys: `hospital_info`, `doctor_profile`, `daily_one_rupee_info`, `akshya_patra_info`, `mission_2040_info`, `donation_coming_soon`
3. **`doctor_qualifications`** — `id`, `entry_type ('qualification' | 'experience')`, `title_en`, `title_hi`, `institution_en`, `institution_hi`, `period_label`, `description_en`, `description_hi`, `sort_order`, `status ('draft' | 'published')`
4. **`research_publications`** — `id`, `title_en`, `title_hi`, `authors`, `journal_name`, `publication_date`, `abstract_en`, `abstract_hi`, `doi`, `external_url`, `sort_order`, `status ('draft' | 'published')`, `created_at`
5. **`academic_activities`** — `id`, `activity_type ('mentorship' | 'teaching' | 'workshop' | 'lecture')`, `title_en`, `title_hi`, `audience_en`, `audience_hi`, `description_en`, `description_hi`, `period_or_date`, `sort_order`, `status ('draft' | 'published')`
6. **`facilities_services`** — `id`, `initiative ('childcare')`, `category`, `title_en`, `title_hi`, `description_en`, `description_hi`, `icon_name`, `sort_order`, `status ('draft' | 'published')`
7. **`achievements`** — `id`, `initiative`, `year`, `title_en`, `title_hi`, `issuer_en`, `issuer_hi`, `description_en`, `description_hi`, `image_url`, `certificate_url`, `status`, `sort_order`
8. **`articles`** (Health Awareness) — `id`, `slug (unique)`, `category`, `title_en`, `title_hi`, `excerpt_en`, `excerpt_hi`, `body_en`, `body_hi`, `cover_image_url`, `cover_alt_en`, `cover_alt_hi`, `published_at`, `status`, `created_at`, `updated_at`
9. **`announcements`** (News & Notices) — `id`, `initiative ('all' | 'childcare' | 'akshya_patra' | 'mission_2040')`, `title_en`, `title_hi`, `body_en`, `body_hi`, `is_pinned`, `published_at`, `expires_at`, `status`
10. **`events_campaigns`** (Akshya Patra & Mission 2040) — `id`, `initiative ('akshya_patra' | 'mission_2040')`, `slug`, `type ('event' | 'campaign' | 'project')`, `phase ('upcoming' | 'completed')`, `title_en`, `title_hi`, `summary_en`, `summary_hi`, `body_en`, `body_hi`, `location_en`, `location_hi`, `event_date`, `cover_image_url`, `status`
11. **`impact_metrics`** (Verified Statistics & Mission 2040 Progress) — `id`, `initiative ('childcare' | 'akshya_patra' | 'mission_2040')`, `metric_key`, `value_numeric`, `unit_en`, `unit_hi`, `label_en`, `label_hi`, `target_numeric (nullable)`, `verified_source_note`, `is_verified (boolean)`, `status`, `sort_order`
   - *Rule:* Public queries filter `status = 'published' AND is_verified = true` so unverified numbers can never leak publicly.
12. **`gallery_items`** — `id`, `initiative ('childcare' | 'akshya_patra' | 'mission_2040' | 'doctor_professional')`, `image_url`, `caption_en`, `caption_hi`, `alt_en`, `alt_hi`, `event_id (nullable FK)`, `sort_order`, `status`, `created_at`
14. **`foundation_initiatives`** — `id`, `slug (unique)`, `title_en`, `title_hi`, `summary_en`, `summary_hi`, `body_en`, `body_hi`, `motif_key`, `sort_order`, `status ('draft' | 'published')`, `created_at`, `updated_at` (configurable initiatives under Shashi Gopal Navdhara Foundation)

### Row Level Security (RLS) Summary
- **Public (`anon`)**: `SELECT` only where `status = 'published'` on content tables; `INSERT` only on `inquiries` (validated via Server Action / Route Handler with rate limit + honeypot).
- **Authenticated Admin (`profiles.role IN ('admin', 'editor')`)**: Full `SELECT`, `INSERT`, `UPDATE`, `DELETE` across content tables and `SELECT`/`UPDATE` on `inquiries`.
- **Storage (`media` bucket)**: Public read for published assets; authenticated admin-only upload/delete with MIME type (`image/jpeg`, `image/png`, `image/webp`) and file size limits (e.g., 5 MB).

---

## 5. Caching, Revalidation & Performance

- Public pages render as **Server Components** using `unstable_cache` / Next.js fetch caching tagged by domain (`tag: 'articles'`, `'events'`, `'gallery'`, `'settings'`, etc.).
- Every admin Server Action calls `revalidateTag(...)` and `revalidatePath(...)` for both `/en` and `/hi` routes immediately after a successful Supabase mutation.
- Heavy animation modules (GSAP `ScrollTrigger` scenes) and admin rich-text/image-cropper components are dynamically imported (`next/dynamic`) so initial public page bundles stay lean.

---

## 6. Future-Ready Donation Architecture (Zero Active Payments)

- The `/donate` page reads its content from `site_settings` (`donation_coming_soon`) and optionally allows users to submit a `"donation_notify"` interest inquiry.
- No payment provider SDKs (Razorpay, Stripe, Cashfree, UPI intent links) are installed or loaded.
- A typed `FEATURE_FLAGS.DONATIONS_ENABLED = false` constant gates any future payment UI, ensuring clean extensibility later without touching core pages.
