# Design System

**Visual Direction:** *Warm, Trustworthy, Human-Centered & Contemporary Editorial*  
Grounded in generous whitespace, refined serif-and-sans typography, balanced asymmetric compositions, and natural photography—avoiding sterile clinical clichés and generic AI-generated templates.

---

## 1. Core Color Palette & Design Tokens

Derived from the official **Shashi Gopal Health Care** logo, balancing clinical authority, warmth, and civic vitality:

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--color-ivory` | `#F7F6EF` | Primary warm canvas background |
| `--color-purple` | `#4E2A5E` | Primary healthcare brand anchor (sophisticated plum/purple from official logo) |
| `--color-green` | `#2D6A4F` | Subtle botanical/child-growth green accent |
| `--color-sage` | `#DDE8D8` | Soft botanical/civic surface tint |
| `--color-red` | `#B33939` | Restrained clinical/care accent (used sparingly for heart/pulse & ₹1 highlight) |
| `--color-gold` | `#D6A55D` | Measured editorial accent (₹1 checkup coin, Akshya Patra, milestones) |
| `--color-navy` | `#243746` | Primary dark ink, headings, and dignified dark bands |

### Official Logo & Photography Rules
- **Official Logo Preservation:** Display the supplied **Shashi Gopal Health Care** logo with its exact colors, typography, and proportions (`object-contain`, never stretched, recolored, or replaced with an AI-generated logo).
- **Child Healthcare & Real Doctor Imagery:** Use child/pediatric-specific photography only (never generic adult healthcare imagery) and actual approved photographs of **Dr. Roushan Shukla** (never represent an AI-generated doctor as Dr. Shukla).

### Supporting Neutral & Semantic Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-paper` | `#FFFFFF` | Clean elevated editorial panels and form inputs |
| `--color-ink` | `#243746` | Primary body copy and headings (contrast > 10:1 on ivory) |
| `--color-ink-muted` | `#52626E` | Captions, dates, secondary labels (contrast > 5.2:1 on ivory) |
| `--color-border` | `#E2E0D5` | Crisp 1px hairline rules and dividers |
| `--color-success` | `#2D6A4F` | Form confirmation (Subtle Green on Sage `#DDE8D8`) |
| `--color-error` | `#B33939` | Validation errors (Restrained Red) |

---

## 2. Initiative-Specific Visual Themes

All four initiatives share the same typography, spacing, and hairline border system, shifting only the surface/accent pairing via `data-theme`:

| Initiative | `data-theme` | Primary Surface | Accent / Structural Anchor | Mood |
| :--- | :--- | :--- | :--- | :--- |
| **Shashi Gopal ChildCare** | `childcare` | `#FAF8F5` (Ivory) | `#602D91` / `#4E2A5E` (Purple) + `#B33939` (Red) | Clinical authority, pediatric warmth |
| **Shashi Gopal Navdhara Foundation** | `foundation` | `#F7F6EF` / `#DDE8D8` | `#2D6A4F` (Forest Green) + `#D6A55D` (Earth Gold) | Nature-inspired civic vitality (pending official branding approval) |
| **Akshya Patra** | `akshya-patra` | `#F7F6EF` / `#FFFFFF` | `#D6A55D` (Gold) + `#2D6A4F` (Subtle Green) | Compassionate stewardship |
| **Mission 2040** | `mission-2040` | `#DDE8D8` (Sage bands) | `#2D6A4F` (Subtle Green) + `#243746` (Slate Navy) | Clean, green civic momentum |
| **Donation (Coming Soon)** | `donate` | `#243746` (Slate Navy) or `#F7F6EF` | `#D6A55D` (Gold hairline rules) | Dignified, transparent restraint |

---

## 3. Typography (English & Hindi)

Loaded via `next/font/google` (`display: 'swap'`):

- **Editorial Headings (`--font-display`):** `Playfair Display` (weights `500`, `600`, `700`, normal & italic) — used for page titles, section headings, and editorial pull-quotes.
- **English Body & UI (`--font-sans`):** `Inter` (weights `400`, `500`, `600`) — used for body copy, navigation, tables, and form controls.
- **Hindi / Devanagari (`--font-devanagari`):** `Noto Sans Devanagari` (weights `400`, `500`, `600`, `700`) — applied when `lang="hi"`.

### Typographic Scale & Bilingual Rules
- **Display H1:** `clamp(2.25rem, 4.2vw, 3.75rem)` | Line-height: `1.12` (EN) / `1.28` (HI)
- **Section H2:** `clamp(1.75rem, 2.8vw, 2.5rem)` | Line-height: `1.2` (EN) / `1.35` (HI)
- **Subheading H3:** `1.25rem–1.5rem` | Line-height: `1.3` (EN) / `1.45` (HI)
- **Body:** `1rem–1.0625rem` (`16px–17px`) | Line-height: `1.65` (EN) / `1.8` (HI) | Max measure: `65ch`
- **Micro / Eyebrow Labels:** `0.75rem` (`12px`), `uppercase`, `letter-spacing: 0.08em` (EN) / `0` (HI)

---

## 4. Anti-Generic-AI Design Principles (Mandatory)

1. **No excessive gradients, glassmorphism, glowing effects, or unnecessary badges:** Use flat, solid editorial surfaces (`#F7F6EF`, `#FFFFFF`, `#DDE8D8`, `#174C49`, `#243746`) separated by crisp `1px` borders or generous vertical whitespace.
2. **No repetitive card grids in every section:** Alternate section compositions purposefully:
   - Editorial 60/40 split (text + portrait/photo)
   - Numbered typographic rows with `1px` horizontal dividers (for facilities, achievements, or timelines)
   - Full-bleed Sage or Deep Teal feature band (for Daily ₹1 Checkup or Mission 2040)
   - Asymmetric masonry/editorial gallery
3. **No meaningless decorative text:** Every label, eyebrow, and caption must carry real informational value.
4. **No excessive rounded containers:** Use restrained architectural radii (`rounded-sm` / `4px` for inputs & buttons, `rounded-md` / `8px` for media frames & panels; avoid bubbly `rounded-3xl` cards).
5. **No generic stock photography presented as actual client imagery:** Until verified client photos are uploaded, render honest, structured editorial placeholders (`[PENDING CLIENT PHOTO: <Description>]`) with clean aspect-ratio frames.
6. **Simpler solutions first:** Prefer CSS transitions, native HTML semantics, and clean server-rendered markup over heavy client-side JS wherever possible.

---

## 5. Responsive Layout Blueprints

- **Breakpoints:** Mobile `< 640px` (`sm`), Tablet `640px–1023px` (`md`), Desktop `>= 1024px` (`lg`, container `max-w-7xl` / `1280px`).
- **Navigation:**
  - *Desktop:* Single-row header (`72px` height), brand wordmark left, 5–6 clean links center, `EN | हिं` switcher right. Solid `#F7F6EF` background with `1px` bottom border `#E2E0D5`.
  - *Mobile:* Brand wordmark + `EN | हिं` quick toggle + accessible `Menu` drawer button (`44×44px` minimum touch target).
- **Section Rhythm:** `py-14 md:py-20 lg:py-28` with `gap-8 lg:gap-14`.

---

## 6. Reusable Component Inventory

| Component | Path | Purpose |
| :--- | :--- | :--- |
| `Container` & `Section` | `src/components/ui/Section.tsx` | Theme-aware (`data-theme`) layout bands with consistent vertical rhythm |
| `Typography` (`Heading`, `Text`, `Eyebrow`) | `src/components/ui/Typography.tsx` | Bilingual serif/sans typography with automatic Hindi line-height |
| `Button` & `LinkButton` | `src/components/ui/Button.tsx` | Primary (`#174C49`), Secondary (outline), Gold (`#D6A55D`), Ghost variants |
| `Navbar` & `MobileDrawer` | `src/components/layout/Navbar.tsx` | Responsive bilingual navigation |
| `LanguageSwitcher` | `src/components/layout/LanguageSwitcher.tsx` | One-click `EN | हिं` path-preserving switcher |
| `Footer` | `src/components/layout/Footer.tsx` | Structured links, verified Bilaspur details, informational disclaimer |
| `EditorialGallery` & `Lightbox` | `src/components/ui/Gallery.tsx` | Filterable natural photo grid + keyboard-accessible lightbox |
| `FormField`, `Input`, `Textarea`, `Select` | `src/components/ui/Form.tsx` | Accessible form primitives with inline error states |
| `Skeleton` & `PageLoader` | `src/components/ui/Loading.tsx` | Calm, non-flashing warm-ivory/sage loading placeholders |
