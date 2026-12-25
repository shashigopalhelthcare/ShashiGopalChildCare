# Backend & Media Integration Report

**Date:** 2026-12-20  
**Stack:** Next.js 15.5.31 (App Router) · TypeScript (`strict: true`) · Supabase PostgreSQL & Auth · Cloudinary Signed Uploads

---

## 1. Database Schema & RLS Verification

All 18 tables across migrations `001`–`007` were verified via Supabase Service Role and Anon clients:

- **Core & Childcare Tables (`001`–`003`)**: `profiles`, `site_settings`, `qualifications`, `publications`, `academic_activities`, `services`, `achievements`, `articles`, `announcements`, `events_campaigns`, `impact_metrics`, `gallery_items`, `inquiries`, `audit_logs` — all present and queryable.
- **Foundation & Media Tables (`004`–`007`)**: `foundation_initiatives`, `foundation_programs`, `media_assets`, `program_media` — all present and queryable.
- **RLS & Authorization Checks**:
  - Anon `SELECT` on `inquiries`: `0` rows returned.
  - Anon `INSERT` on `media_assets` & `foundation_programs`: blocked by RLS policy.
  - Anon `SELECT` on `media_assets`: `0` rows for `status = 'draft'`, `1` row for `status = 'published'`.
  - Foreign-key delete protection on `program_media.media_asset_id`: `ON DELETE RESTRICT` (`23503`) blocks deleting referenced assets unless explicitly unlinked/confirmed.

---

## 2. Verified Content Migration (Non-Destructive)

Populated initial verified rows without inventing credentials, stats, or overwriting existing records (`upsert` with `ignoreDuplicates: true`):
- `foundation_initiatives`: 7 published bilingual initiatives (`blood-donation`, `animal-welfare`, `green-mission`, `health-camps`, `cleanliness-drives`, `community-welfare`, `mission-navdhara-2040`).
- `site_settings`: 3 verified keys (`doctor_profile`, `checkup_program`, `donation_coming_soon`).
- Wired dynamic cached reads (`getPublishedFoundationInitiatives`, `getPublishedFoundationInitiativeBySlug`) in `src/lib/queries/public.ts`, consumed by `/foundation` and `/foundation/[slug]` with `revalidateTag('foundation')` in `src/app/admin/actions.ts`.

---

## 3. End-to-End Cloudinary + Supabase Media Test

Executed against live `.env.local` Cloudinary and Supabase endpoints (with full cleanup afterward):
1. Signed direct upload (`SHA-1` signature) → `200 OK`.
2. Server-side Cloudinary response signature verification → Passed.
3. Responsive CDN transformation (`f_auto,q_auto:good,c_limit,w_480`) → `200 image/png`.
4. `media_assets` draft → published RLS transition → Passed.
5. `foundation_programs` + `program_media` `ON DELETE RESTRICT` check → Passed (`23503`).
6. Supabase row cleanup + Cloudinary `destroy` → `200 {"result":"ok"}`.

---

## 4. Build, Auth & HTTP Route Verification

- **`npx tsc --noEmit`**: Passed (0 errors).
- **`npm run lint`**: Passed (0 warnings/errors).
- **`npm run build`**: Passed (`20/20` static pages generated; all dynamic/API routes built).
- **Live Server (`http://localhost:3002`)**:
  - Public routes (`/`, `/hi`, `/childcare`, `/hi/childcare`, `/foundation`, `/foundation/blood-donation`, `/gallery`): `200 OK`.
  - Protected `/admin`: `307` redirect to `/admin/login`.
  - Unauthenticated admin APIs (`/api/admin/media`, `/api/admin/media/sign`, `/api/admin/media/verify`, `/api/admin/program-media`): `401 Unauthorized`.

---

## 5. Remaining Manual Setup Item

- `public.profiles` currently has `0` rows. Create your admin user in **Supabase Dashboard → Authentication → Users** and insert/update their row in `public.profiles` with `role = 'admin'` and `is_active = true` to sign in at `/admin/login`.
- Note: An older server process remains bound on port `3001`; the fresh build is running on **http://localhost:3002**.
