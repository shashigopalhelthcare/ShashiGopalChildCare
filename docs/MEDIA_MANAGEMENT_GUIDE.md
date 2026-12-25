# Centralized Media Management Guide (Cloudinary + Supabase)

This document describes the architecture, configuration, security model, usage monitoring, and recovery procedures for the centralized media system serving **Shashi Gopal ChildCare** and **Shashi Gopal Navdhara Foundation**.

---

## 1. Architecture Overview

| Layer | Responsibility | Implementation |
| --- | --- | --- |
| **PostgreSQL Metadata** | `media_assets` & `program_media` tables, RLS, bilingual alt/captions, consent flags | `supabase/migrations/007_centralized_media_system.sql` |
| **Provider Abstraction** | Isolated Cloudinary signing, verification, and asset deletion | `src/lib/media/service.ts`, `src/lib/media/cloudinary.ts` |
| **CDN & Optimization** | Responsive `f_auto,q_auto,c_limit,w_*` URLs; `unoptimized` on `<Image>` for Cloudinary URLs to avoid duplicate Next.js optimization | `src/lib/media/delivery.ts`, `src/components/ui/OptimizedImage.tsx` |
| **Authenticated APIs** | Signed upload generation, server-side signature verification, search/filter, archive/restore, reference-safe delete | `src/app/api/admin/media/{sign,verify,route}.ts` |
| **Admin UI** | Drag-and-drop multi-file uploader with canvas cropping, progress, cancel/retry, Media Library, and reusable `MediaPickerModal` | `src/components/admin/media/` |

---

## 2. Environment Variables & Account Setup

### Required `.env.local` Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Cloudinary (Server-only — NEVER prefix with NEXT_PUBLIC_)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

### Setup Steps
1. **Cloudinary Account**:
   - Sign in at [cloudinary.com](https://cloudinary.com).
   - From **Programmable Media → Dashboard**, copy **Cloud Name**, **API Key**, and **API Secret** into `.env.local`.
   - Keep **Strict Transformations** optional; signed uploads work out of the box via `/api/admin/media/sign`.
2. **Supabase Database Migrations**:
   - Run `supabase/migrations/001` through `007_centralized_media_system.sql` in **Supabase SQL Editor** (or via `npx supabase db push`).
   - Confirm RLS is enabled on `public.media_assets` and `public.program_media`.
3. **Production Build**:
   - Run `npm run build` after updating `.env.local` so `next.config.ts` (`res.cloudinary.com`) and public env variables are compiled.

---

## 3. Security & Privacy Controls

- **Zero Client Secret Exposure**: `CLOUDINARY_API_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` are read exclusively in server-side Node routes/actions.
- **Role-Based Authorization**: Every `/api/admin/media/*` endpoint verifies `getAdminUser()` (`admin` or `editor` in `public.profiles` with `is_active = true`).
- **Signed Direct Upload + Server Verification**:
  1. Client requests short-lived signature (`POST /api/admin/media/sign`) after validating MIME type, `<= 5 MB` file size, photo consent, and no-patient-PHI confirmation.
  2. Client uploads directly to Cloudinary via XHR (supporting progress, abort/cancel, and retry).
  3. Client submits Cloudinary's `public_id`, `version`, and `signature` to `POST /api/admin/media/verify`, which recomputes `SHA-1(public_id=...&version=...<secret>)` before writing to PostgreSQL.
- **Metadata Stripping & Alpha Preservation**: Client-side `<canvas>` cropping/encoding strips EXIF/GPS metadata prior to upload while preserving alpha transparency for PNG/WebP cutouts.
- **Unpublished & Archived Media**: RLS restricts public `SELECT` on `media_assets` to `status = 'published' AND archived_at IS NULL`.

---

## 4. Reference Safeguards & Orphaned Asset Recovery

- **Deletion Protection**: `DELETE /api/admin/media?id=<uuid>` checks `program_media` references and returns `409 Conflict` unless `force=true` is explicitly confirmed by the administrator.
- **Soft Archiving**: Archiving sets `archived_at` and flips `status` to `'draft'`, hiding the asset from public pages without breaking database integrity. Archived items can be restored at any time from **Media Library → Show Archived**.
- **Abandoned / Orphaned Uploads**:
  - If a browser closes mid-upload before `/api/admin/media/verify` completes, no row is created in `media_assets`.
  - Periodically inspect the `shashi-gopal/` folder in **Cloudinary Media Library** or compare Cloudinary's asset list against `SELECT public_id FROM public.media_assets` to remove unverified orphaned files.
- **Usage Monitoring**:
  - Monitor bandwidth, storage, and transformation credits in **Cloudinary Dashboard → Reports / Usage**.
  - `bytes`, `width`, and `height` are stored per asset in `public.media_assets` for local auditing.
