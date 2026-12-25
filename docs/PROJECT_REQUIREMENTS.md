# Project Requirements Document (PRD)

**Project:** Shashi Gopal Health Care & Community Initiatives Web Platform  
**Location:** Bilaspur, Chhattisgarh, India  
**Official Healthcare Branding:** Shashi Gopal Health Care  
**Lead Physician:** Dr. Roushan Shukla — Child Care Specialist (Clinician, Researcher & Medical Educator)  
**Version:** 1.1 (Updated with Client Official Information)

---

## 1. Executive Summary

This platform serves as the unified digital home for **Shashi Gopal Childcare** and its three associated social/community initiatives in Bilaspur, Chhattisgarh: **Akshya Patra** (cow welfare NGO), **Mission 2040** (civic & environmental cleanliness/greening drive), and a future-ready **Donation** portal.

The platform must balance **clinical trust and warmth** (for pediatric childcare) with **civic energy and compassion** (for animal welfare and environmental action), delivered through a cohesive, premium, bilingual (English & Hindi) web experience with purpose-driven animations and a secure bilingual admin panel.

---

## 2. Two Primary Organizational Pillars & Functional Requirements

The platform is structured around **two primary pillars** (plus a future-ready Donation Coming Soon page):

### 2.1 Pillar 1: Shashi Gopal ChildCare (Core Pediatric & Academic Presence)
- **Purpose:** Informational website establishing clinical trust, academic credibility, accessibility, and community care under **Shashi Gopal Health Care**, led by **Dr. Roushan Shukla (Child Care Specialist)**.
- **Required Content Modules (8 Dedicated Sections):**
  1. **About Dr. Roushan Shukla:** Biography, philosophy of care, and clinical-academic leadership.
  2. **Professional Qualifications & Experience:** Verified degrees, fellowships, registrations, and institutional roles.
  3. **Clinical Practice & Child Healthcare:** Pediatric facilities, child-specific care services, and health awareness articles.
  4. **Research & International Publications:** Dr. Shukla's international medical journal publications, supporting article title, authors, journal name, publication date, abstract/summary, DOI, and external publication links (zero fabricated entries).
  5. **Medical Education & Mentorship:** Teaching and mentoring of postgraduate pediatric residents and neonatology fellows.
  6. **Achievements & Recognitions:** Verified awards, honors, and certificates.
  7. **Daily ₹1 Checkup Initiative:** Dedicated highlight explaining the mission, verified timings, and community impact.
  8. **Social Welfare Contributions:** Integration with Akshya Patra (cow welfare) and Mission 2040 (Bilaspur civic/environmental drives), plus photo gallery and announcements.
- **Explicit Exclusions (Hard Constraints):**
  - **NO** online appointment booking or slot scheduling.
  - **NO** patient accounts, patient login, or patient portals.
  - **NO** electronic medical records (EMR), lab report downloads, or medical history forms.
  - **NO** unverified medical claims, fabricated testimonials, or invented publication titles, journal names, qualifications, institutions, awards, or statistics.
  - **NO** AI-generated portraits representing Dr. Roushan Shukla; **NO** replacement logo generation.

### 2.2 Pillar 2: Shashi Gopal Navdhara Foundation
- **Purpose:** Centralized civic, humanitarian, and environmental arm uniting all community initiatives under **Shashi Gopal Navdhara Foundation**, with configurable CMS support for future programs.
- **Expandable Initiatives:**
  1. **Blood Donation** (`/foundation/blood-donation`)
  2. **Animal Welfare** (`/foundation/animal-welfare`, including the **Akshya Patra** cow care and 24×7 feeding initiative)
  3. **Green Mission** (`/foundation/green-mission`, tree plantation & care)
  4. **Health Camps** (`/foundation/health-camps`)
  5. **Cleanliness Drives** (`/foundation/cleanliness-drives`)
  6. **Community Welfare Programs** (`/foundation/community-welfare`)
  7. **Mission Navdhara 2040** (`/foundation/mission-navdhara-2040`, long-term vision for Cleanest, Greenest, Purest Bilaspur)
- **Preserved Redirects:** `/akshya-patra` redirects to `/foundation/animal-welfare`; `/mission-2040` redirects to `/foundation/mission-navdhara-2040`.
- **Volunteer Participation:** Inquiry/interest form only (no online payments, no fabricated NGO credentials or statistics).

### 2.4 Donation (Dedicated Coming Soon Page)
- **Purpose:** Communicate transparency and readiness for future charitable contributions without processing payments today.
- **Required Content Modules:**
  - Dedicated `/donate` (and `/hi/donate`) route with clear "Coming Soon" messaging in English & Hindi.
  - Overview of which initiatives future donations will support (Shashi Gopal Childcare ₹1 Checkup / Akshya Patra / Mission 2040).
  - Optional "Notify Me When Live" email/phone interest capture (or direct inquiry link).
  - Future-ready database/architecture notes (e.g., placeholder `donation_intents` or feature-flag readiness) **with zero active payment gateway SDKs, zero checkout flows, and zero active payment links**.

---

## 3. Core Platform Requirements

### 3.1 Bilingual Support (English & Hindi)
- **One-click language switcher** visible in the main header (and mobile drawer) on every page.
- URL-based locale routing (`/en/...` or default `/` for English, `/hi/...` for Hindi) via `next-intl`.
- Preserves current page path when switching languages (e.g., `/akshya-patra` ↔ `/hi/akshya-patra`).
- All public UI strings, metadata, and CMS content available in both English and Hindi.

### 3.2 Premium UI/UX & Purpose-Driven Animations
- Editorial-grade typography, generous whitespace, and distinct yet harmonious visual accents per initiative under one unified design system.
- Purpose-driven animations using **Motion** and **GSAP**:
  - Smooth hero choreography, scroll-triggered section reveals, interactive initiative cards, progress counters, and gallery lightboxes.
  - Zero gratuitous or distracting motion; full support for `prefers-reduced-motion`.

### 3.3 Secure Bilingual Admin Panel (`/admin`)
- Protected by Supabase Auth (email/password login, no public registration).
- Role-based access control (`admin` / `editor`).
- **Editable Modules:**
  - Site settings, official hospital logo, & contact/location details (EN/HI).
  - Doctor's biography and professional profile (Dr. Roushan Shukla, EN/HI).
  - Qualifications and experience timeline (EN/HI).
  - Research publications (title, authors, journal name, publication date, abstract EN/HI, DOI, external URL).
  - Academic and teaching activities (pediatric residents & neonatology fellows mentorship, EN/HI).
  - Achievements and certificates (EN/HI + certificate/photo upload).
  - Hospital facilities & child healthcare services (EN/HI).
  - Health awareness articles (rich structured content, cover image, tags, publish status, EN/HI).
  - News & Announcements (EN/HI, pin/priority, expiry/publish dates).
  - Events & Campaigns (for Akshya Patra & Mission 2040, EN/HI, status: upcoming/completed).
  - Impact Statistics / Progress Metrics (verified numbers, unit, label EN/HI, initiative).
  - Professional photographs & galleries (image upload to Supabase Storage, initiative tag, bilingual captions & alt text).
  - Volunteer & Contact Inquiries viewer (filter by initiative, mark as reviewed/contacted).
- **Bilingual Editing UX:** Tabbed or side-by-side English & Hindi fields with validation indicators.

### 3.4 Non-Functional Requirements
- **Responsiveness:** Mobile-first, tested across mobile (`375px`), tablet (`768px`), and desktop (`1280px+`).
- **Performance:** Target Lighthouse Performance >= 90, Core Web Vitals green (LCP < 2.5s, CLS < 0.1, INP < 200ms).
- **SEO:** Clean semantic URLs, localized metadata, `hreflang`, XML sitemap, `robots.txt`, structured data.
- **Accessibility:** WCAG 2.1 AA compliance, keyboard-navigable menus/modals/lightboxes, proper contrast in both light surfaces and accent badges.
- **Security:** Strict RLS policies, Zod validation, CSRF-safe Server Actions/Route Handlers, security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options`).
