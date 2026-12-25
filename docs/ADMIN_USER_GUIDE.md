# Admin CMS User Guide

**Admin URL:** `/admin` (Sign in at `/admin/login`)

---

## 1. Roles & Permissions
- **Admin:** Full access to all content, media, inquiries, site settings, audit logs, and user role management.
- **Editor:** Full access to create, edit, draft, and publish bilingual content, media, and review inquiries. Cannot change user roles.

---

## 2. Managing Bilingual Content (English & Hindi)
- Every content module provides **English (`EN`)** and **Hindi (`HI`)** fields.
- Items without Hindi text display a **`HI Missing`** badge in the list and are counted on the **Dashboard** (`Missing Hindi Translations`).
- **Draft vs. Published:** New items default to `draft` (hidden from public visitors). Change status to `published` and save to immediately update the live public website.

---

## 3. Admin Modules Overview
1. **Dashboard (`/admin`):** Quick counts, missing Hindi translation alerts, and recent audit logs.
2. **Site, ₹1, Appearance & SEO (`/admin/site-settings`):** Edit hospital contact/OPD timings, Dr. Roushan Shukla's bio, Daily ₹1 Checkup schedule, appearance/logo settings, SEO metadata, and Donation Coming-Soon copy.
3. **Dr. Shukla, Research & Edu (`/admin/doctor-profile`):**
   - Add qualifications & clinical experience.
   - Add international medical journal publications (title, authors, journal name, publication date, abstract, DOI, external link).
   - Add medical education & mentorship activities (pediatric residents & neonatology fellows).
4. **Services, Awards & Impact (`/admin/initiatives`):**
   - Manage child healthcare services & facilities.
   - Manage achievements & recognitions.
   - Manage verified impact metrics (metrics appear publicly **only** when both *Verified* and *Published* are checked).
5. **Articles, News & Events (`/admin/content`):** Create/publish health awareness articles, pinned announcements, and Akshya Patra / Mission 2040 events & campaigns.
6. **Media Library (`/admin/gallery`):** Upload JPEG, PNG, or WebP photos (max 5 MB) with required English alt text and bilingual captions.
7. **Volunteer & Inquiries (`/admin/inquiries`):** Review volunteer registrations and general inquiries; update status (`new` → `reviewed` → `archived`).
8. **Users & Audit Logs (`/admin/users`):** Manage active admin/editor roles (Admin only) and review the administrative audit trail.
