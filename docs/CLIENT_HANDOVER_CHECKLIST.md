# Client Handover Checklist

Use this checklist to complete pre-launch verification with the client before switching DNS to production.

---

## 1. Official Client Content & Assets Required (See `docs/CLIENT_INFORMATION_REQUIRED.md`)
- [ ] **Official Hospital Logo:** High-resolution PNG/SVG of the Shashi Gopal Health Care logo placed at `public/images/logo.png` (preserving exact design, colors, typography, and proportions).
- [ ] **Approved Photographs of Dr. Roushan Shukla:** Real, approved portrait/clinical photos uploaded via `/admin/gallery`.
- [ ] **Hospital Details:** Verified Bilaspur street address, Google Maps coordinates, phone number(s), official email, and OPD timings.
- [ ] **Daily ₹1 Checkup Details:** Verified timings, days, and eligibility notes.
- [ ] **Dr. Shukla's Verified Credentials:** Degrees (MBBS, MD/DCH, Fellowships), Medical Council registration number, and institutional experience.
- [ ] **International Publications:** Verified list of papers (title, authors, journal, date, abstract, DOI, URL).
- [ ] **Achievements & Certificates:** Verified honors and issuing bodies.
- [ ] **Akshya Patra & Mission 2040:** Verified NGO registration (if applicable), gaushala/center address, coordinator contacts, verified impact statistics, and upcoming/completed campaigns.

---

## 2. Technical & Security Sign-Off
- [ ] Supabase project created and `001_initial_schema.sql`, `002_rls_policies.sql`, `003_storage.sql` applied.
- [ ] Public sign-ups disabled in Supabase Auth; initial Super Admin provisioned in `profiles`.
- [ ] Production environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`) configured.
- [ ] Live multi-viewport browser check (`375px`, `768px`, `1280px`) and Lighthouse audit completed on staging URL.
- [ ] Confirmed zero `[PENDING CLIENT INPUT]` or `[DEV SEED]` placeholders remain on published pages.
