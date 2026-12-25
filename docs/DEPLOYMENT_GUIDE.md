# Deployment Guide

## 1. Prerequisites
- Node.js `20+` or `22+`
- Supabase project (PostgreSQL, Auth, Storage)
- Hosting platform (Vercel recommended for Next.js 15 App Router)

## 2. Supabase Setup
1. Create a Supabase project.
2. In **Authentication → Providers → Email**, disable public sign-ups so only admin-created accounts can sign in.
3. Run migrations in `supabase/migrations/` in exact order:
   - `001_initial_schema.sql`
   - `002_rls_policies.sql`
   - `003_storage.sql`
4. Create the initial super-admin user in **Authentication → Users**, then insert their `profiles` row:
   ```sql
   INSERT INTO public.profiles (id, email, full_name, role, is_active)
   VALUES ('<USER_UUID>', '<ADMIN_EMAIL>', 'Administrator', 'admin', true);
   ```

## 3. Environment Variables
Set the following in Vercel (or `.env.local` for local production testing):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` (e.g. `https://shashigopalhealthcare.in`)
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, optional; never prefix with `NEXT_PUBLIC_`)

## 4. Build & Deploy
```bash
npm ci
npx tsc --noEmit
npm run lint
npm run build
```
Deploy via Vercel Git integration (`main` branch) or `vercel --prod`.

## 5. Post-Deploy Smoke Check
1. Verify `https://<domain>/robots.txt` and `https://<domain>/sitemap.xml`.
2. Verify `https://<domain>/admin` redirects to `/admin/login`.
3. Sign in to `/admin`, upload the official hospital logo (`public/images/logo.png` or via Media Library), and publish verified client content.
