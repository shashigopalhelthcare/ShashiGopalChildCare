# AGENTS.md — Permanent Project Rules

This file defines mandatory, permanent rules for all AI agents and contributors working on the **Shashi Gopal Childcare** web platform (Bilaspur, Chhattisgarh, India).

---

## 1. Zero-Fabrication & Truthfulness Policy (STRICT)

- **NEVER invent** doctor names, medical degrees, registration numbers, hospital addresses, phone numbers, email addresses, clinic timings, medical claims, patient testimonials, impact statistics, NGO registration numbers (e.g., 80G, 12A, Darpan ID), or partner/award names.
- Whenever real client data is not yet provided, use explicit structured placeholders (`[PENDING CLIENT INPUT: <Field>]`) or omit the metric/section from public rendering until verified data is supplied in the CMS/database.
- All unverified client inputs must be tracked in `docs/CLIENT_INFORMATION_REQUIRED.md`.
- Do not display placeholder "lorem ipsum" text or fake numbers in production builds.

---

## 2. Scope & Domain Boundaries

The website represents **four distinct initiatives**:
1. **Shashi Gopal Childcare** — Informational pediatric/childcare hospital presence, doctor biography, facilities, daily ₹1 checkup initiative, health awareness articles, gallery, announcements, contact & location.
   - **STRICT EXCLUSION:** Informational website only. **No** appointment booking, **no** patient accounts/login, **no** electronic medical records (EMR), **no** online prescriptions, and **no** telemedicine/diagnostic forms.
2. **Akshya Patra** — Cow welfare NGO, 24×7 food and care initiative, activities, events, gallery, verified impact statistics, and volunteer participation (inquiry/interest form only, no payment).
3. **Mission 2040** — "Cleanest, Greenest, Purest Bilaspur" civic & environmental initiative: tree plantations, cleanliness drives, environmental awareness, upcoming campaigns, completed projects, progress tracking, and volunteer participation.
4. **Donation** — Dedicated **Coming Soon** page with future-ready architecture and **zero active payment functionality** (no payment gateway SDKs, no UPI QR codes, no bank account numbers unless explicitly provided and approved for display later).

---

## 3. Technology Stack & Dependency Discipline

- **Framework:** Next.js (App Router, stable LTS/current stable release) with TypeScript (`strict: true`).
- **Styling:** Tailwind CSS (v4 or stable v3 with `@tailwindcss/postcss` — keep configuration clean and consistent).
- **Internationalization (i18n):** `next-intl` with one-click English (`en`) and Hindi (`hi`) switching across all public pages and bilingual admin content.
- **Animations:**
  - `motion` (React declarative UI transitions, layout animations, micro-interactions, page/section reveals).
  - `gsap` (ScrollTrigger timelines, pinned/scrubbed storytelling sequences, SVG/path or counter choreography where GSAP excels).
  - Respect `prefers-reduced-motion: reduce` globally.
- **Backend / Database / Auth / Storage:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with Row Level Security (RLS) enforced on all tables and storage buckets.
- **Dependency Rule:** Avoid unnecessary dependencies. Do not install heavy UI kits (e.g., MUI, Chakra, AntD) or redundant state/animation libraries. Prefer native Web APIs, Tailwind utilities, and small well-audited primitives.

---

## 4. Bilingual & Content Architecture Rules

- Every public-facing CMS entity (articles, news, announcements, events, campaigns, gallery captions, initiative highlights, FAQs) MUST support both **English (`en`)** and **Hindi (`hi`)** fields.
- Static UI chrome (navigation, buttons, labels, footers, metadata) MUST live in `messages/en.json` and `messages/hi.json` managed via `next-intl`.
- Admin panel MUST support bilingual editing (side-by-side or tabbed EN/HI inputs) with clear completion indicators so Hindi content is never left silently broken.
- Hindi typography must use a high-legibility Devanagari-compatible font (`Noto Sans Devanagari` paired with the primary Latin typeface) with proper `line-height` and `letter-spacing` adjustments.

---

## 5. Security, Privacy & Admin Panel Rules

- Admin routes (`/admin/**`) MUST be protected by Supabase Auth + server-side session verification + role check (`admin` / `editor` in `profiles` or custom claims).
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the client bundle. Only use it in strictly isolated server-only utilities if needed.
- Enforce **Row Level Security (RLS)** on every Supabase table:
  - Public `SELECT` allowed only for `status = 'published'` rows.
  - `INSERT`, `UPDATE`, `DELETE` allowed only for authenticated admin users.
  - Volunteer/contact inquiry submissions: `INSERT` allowed publicly with server-side validation, rate limiting, and honeypot/anti-spam protection; `SELECT` restricted to admins.
- Sanitize all rich-text/HTML content before rendering. Prefer structured JSON/Markdown over raw HTML.
- Validate all inputs with `zod` on both client and server (Route Handlers / Server Actions).

---

## 6. Performance, SEO & Accessibility Standards

- **SEO:** Dynamic `generateMetadata` per locale, `hreflang` alternates (`en`, `hi`), OpenGraph/Twitter cards, `sitemap.xml`, `robots.txt`, and JSON-LD structured data (`MedicalClinic` / `Physician` / `NGO` / `Event` — using only verified data).
- **Accessibility (WCAG 2.1 AA):** Semantic HTML landmarks, keyboard navigation, visible focus rings, `aria-label`s in active locale, sufficient color contrast (>= 4.5:1 for body text), `alt` text required on all uploaded gallery/article images in both EN and HI.
- **Performance:** Next.js `Image` optimization, dynamic imports for heavy GSAP/admin modules, minimal client JS on informational pages, proper caching/revalidation (`revalidatePath` / `revalidateTag`) when admin updates content.

---

## 7. Development Workflow Rules

- **Documentation First:** No application code is written until `docs/PROJECT_REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, `docs/SITEMAP.md`, `docs/DESIGN_SYSTEM.md`, `docs/ANIMATION_PLAN.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/CLIENT_INFORMATION_REQUIRED.md`, and `AGENTS.md` are reviewed and approved.
- **Code Quality:** Small, single-purpose functions/components, strict TypeScript types (no `any`), no duplicated logic, and clean separation between server data fetching and client interactive/animated components.
- **Verification:** Every phase must pass `tsc --noEmit`, `npm run lint`, and `npm run build` before moving to the next phase.

---

## 8. Adaptive Motion, Responsiveness & Media Optimization Rules

- **Three Motion Tiers (`enhanced`, `lightweight`, `minimal`):** Adapt animation complexity using `prefers-reduced-motion`, hardware concurrency, device memory, `navigator.connection.saveData`, viewport size, observed frame rate, and manual user preference—never relying solely on user-agent detection.
- **GPU-Only & Lifecycle Discipline:** Animate only `transform`, `opacity`, and restrained `clip-path`. Pause looping animations when off-screen or when `document.hidden` (`visibilitychange`), and always clean up GSAP timelines, `ScrollTrigger`s, observers, and listeners on unmount.
- **Responsiveness (`320px` to `2560px+`):** Adapt mobile compositions rather than shrinking desktop layouts. Use `overflow-x: clip` (preserving `position: sticky`) to prevent horizontal overflow across English and Hindi.
- **Media & Bundle Discipline:** Serve AVIF/WebP via `next/image`, lazy-load below-the-fold media, dynamically import heavy GSAP scenes, never auto-play heavy background videos, and provide static fallbacks for complex illustrations.
