# Supabase Backend & Admin CMS Setup Guide

## 1. Create Supabase Project
1. Create a new project in [Supabase](https://supabase.com/).
2. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, never exposed to client)

## 2. Run Database & Storage Migrations
Execute the SQL files in `supabase/migrations/` in order via the Supabase SQL Editor (or `supabase db push`):
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_policies.sql`
3. `supabase/migrations/003_storage.sql`

*(Optional for local/dev testing only)*: Run `supabase/seed.dev.sql`. Do not leave `[DEV SEED]` items published in production.

## 3. Provision the First Super Admin User
1. In **Supabase Dashboard → Authentication → Users**, create an admin user with email and password (public sign-ups should be disabled in Auth settings).
2. Copy the created user's `UUID` and run in the SQL Editor:
```sql
INSERT INTO public.profiles (id, email, full_name, role, is_active)
VALUES ('<USER_UUID>', 'admin@example.com', 'Super Admin', 'admin', true);
```
3. Visit `/admin/login` and sign in.

## 4. Security Checklist
- Ensure **Confirm Email** / **Disable Signups** is configured in Supabase Auth so arbitrary visitors cannot register.
- Never upload SVG or HTML files to the `media` bucket (enforced at both RLS/bucket MIME level and server validation).
- Only verified `impact_metrics` (`is_verified = true` and `status = 'published'`) appear on public pages.
