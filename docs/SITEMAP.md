# Sitemap & Information Architecture

All public routes support seamless English (`/` or `/en/...`) and Hindi (`/hi/...`) switching via `next-intl`.

---

## 1. Public Sitemap

```text
/ (en) | /hi (hi)
│
├── /                                   # Unified Home: Two Primary Pillars (ChildCare & Navdhara Foundation),
│                                       # Daily ₹1 Checkup Highlight, Mission Navdhara 2040 Preview & Contact
│
├── /childcare                          # Pillar 1: Shashi Gopal ChildCare & Dr. Roushan Shukla
│
├── /foundation                         # Pillar 2: Shashi Gopal Navdhara Foundation Landing
│   ├── /foundation/blood-donation      # Blood Donation
│   ├── /foundation/animal-welfare      # Animal Welfare (incl. Akshya Patra 24×7 Cow Care)
│   ├── /foundation/green-mission       # Green Mission (Tree Plantations)
│   ├── /foundation/health-camps        # Health Camps
│   ├── /foundation/cleanliness-drives  # Cleanliness Drives
│   ├── /foundation/community-welfare   # Community Welfare Programs
│   └── /foundation/mission-navdhara-2040 # Mission Navdhara 2040 (Cleanest, Greenest, Purest Bilaspur)
│
├── /akshya-patra                       # Redirect -> /foundation/animal-welfare
├── /mission-2040                       # Redirect -> /foundation/mission-navdhara-2040
│
├── /health-articles                    # Health Awareness Articles Index (Filterable)
│   └── /health-articles/[slug]         # Individual Bilingual Article Page
│
├── /announcements                      # Hospital & Initiative News / Notices Archive
│
├── /gallery                            # Unified Media Gallery (Filterable by Initiative)
│
├── /contact                            # Hospital Address, OPD Timings, Map & Contact Inquiry
│
└── /donate                             # Dedicated Coming Soon Page (Future-ready, no payments)
```

---

## 2. Navigation Structure

### Top Header (Desktop & Mobile Drawer)
- **Brand Mark:** Shashi Gopal Childcare (links to `/`)
- **Primary Links (Max 6 top-level items for clean scannability):**
  1. **Childcare** (`/childcare`)
  2. **Akshya Patra** (`/akshya-patra`)
  3. **Mission 2040** (`/mission-2040`)
  4. **Health & News** (Dropdown or grouped links: `/health-articles`, `/announcements`, `/gallery`)
  5. **Contact** (`/contact`)
  6. **Donate** (`/donate` — subtle pill badge indicating "Coming Soon" or clean CTA)
- **Utility Controls:**
  - **EN | हिं** One-click Language Switcher

### Footer
- **Column 1:** Brand summary & Bilaspur, Chhattisgarh location note (verified address when provided)
- **Column 2:** Initiatives (`/childcare`, `/akshya-patra`, `/mission-2040`, `/donate`)
- **Column 3:** Resources (`/health-articles`, `/announcements`, `/gallery`, `/contact`)
- **Column 4:** Informational Disclaimer (clearly stating no online medical consultation/booking) & Language Switcher

---

## 3. Admin Panel Sitemap (`/admin`)

*Protected by Supabase Auth + Role Check (`admin` / `editor`). Disallowed in `robots.txt`.*

```text
/admin
├── /admin/login                        # Secure Sign-In
├── /admin                              # Dashboard (Content counts, recent inquiries)
├── /admin/site-settings                # Hospital info, official logo, ₹1 checkup, Initiative intros
├── /admin/doctor-profile               # Dr. Roushan Shukla bio, portrait, qualifications & experience
├── /admin/publications                 # Research & International Publications (DOI, abstract, links)
├── /admin/academics                    # Medical Education, Residents & Neonatology Fellows mentorship
├── /admin/articles                     # Health Awareness Articles (List, Create, Edit EN/HI)
├── /admin/announcements                # News & Notices (List, Create, Pin, Publish)
├── /admin/events                       # Akshya Patra & Mission 2040 Events/Campaigns/Projects
├── /admin/initiatives                  # Facilities, Achievements/Certificates, Verified Impact Metrics
├── /admin/gallery                      # Professional Photos & Gallery Upload (EN/HI captions)
└── /admin/inquiries                    # Volunteer & Contact Submissions (Status tracking)
```
