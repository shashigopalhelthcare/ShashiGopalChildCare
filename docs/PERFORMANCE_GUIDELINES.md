# Performance & Adaptive Motion Guidelines

**Target Budgets:** Smooth 60 FPS motion · LCP `<= 2.5s` · INP `<= 200ms` · CLS `<= 0.1`  
**Supported Viewports:** `320px` to `2560px+` (tested at `320`, `360`, `390`, `768`, `1024`, `1440`, `1920px`)

---

## 1. Three-Tier Adaptive Motion Architecture (`src/lib/adaptive-motion.tsx`)

| Tier | Trigger Conditions | Behavior |
| :--- | :--- | :--- |
| **`enhanced`** | Desktop/high-end devices (`hardwareConcurrency > 4`, `deviceMemory > 4` or unspecified, `saveData = false`, `width >= 768px`, no reduced motion, healthy FPS) | Full GSAP `ScrollTrigger` choreography, layered parallax, portrait clip-path mask, word-by-word staggers |
| **`lightweight`** | Mid/low-end phones (`width < 768px`), `hardwareConcurrency <= 4`, `deviceMemory <= 4`, or observed frame drops | Simplified 2D `transform`/`opacity` reveals; disables scroll-scrubbed parallax and heavy clip-path masks |
| **`minimal`** | `prefers-reduced-motion: reduce`, `saveData = true`, `hardwareConcurrency <= 2`, `deviceMemory <= 2`, or manual "Reduced Motion" toggle | Immediate static rendering of all content and illustrations; zero looping or scroll-linked motion |

### Manual Accessibility Override
- A persistent **Animation Preference** control (`Auto` / `Reduced`) in the website footer writes `sg_motion_pref` to `localStorage` and updates `<MotionConfig reducedMotion>` immediately.

---

## 2. Runtime & Tab-Visibility Discipline

- **Off-Screen Pausing:** Looping GSAP timelines (`CowFeedingScene`) use `ScrollTrigger` (`onEnter`, `onLeave`, `onEnterBack`, `onLeaveBack`) to pause when scrolled out of view.
- **Hidden Tab Pausing:** `visibilitychange` listeners pause active looping timelines when `document.hidden` is `true` and resume only when visible and in-viewport.
- **Zero Scroll Hijacking:** Native browser scrolling is never intercepted or smoothed artificially.

---

## 3. Media, Font & Bundle Optimization

- **Images:** `next.config.ts` enables `formats: ['image/avif', 'image/webp']`. Hero portrait uses `priority`; gallery & below-the-fold images lazy-load by default.
- **Dynamic Imports:** Heavy below-the-fold GSAP sections (`CowFeedingScene`, `CityTransformation`, `EditorialJourney`) are loaded via `next/dynamic` so navigation and above-the-fold LCP never wait on non-critical animation code.
- **Fonts:** `Playfair Display`, `Inter`, and `Noto Sans Devanagari` load via `next/font/google` with `display: 'swap'`.
- **Overflow Safety:** `body` uses `overflow-x: clip` (preventing horizontal scroll at `320px` while preserving `position: sticky`).

---

## 4. Verification Protocol

1. Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` and inspect First Load JS per route.
2. Verify responsive layouts across `320`, `360`, `390`, `768`, `1024`, `1440`, and `1920px` in both English (`/`) and Hindi (`/hi`).
3. Profile in Chrome DevTools with **4× CPU slowdown**, **Slow 3G / Fast 4G** throttling, and **Emulate CSS `prefers-reduced-motion: reduce`**.
4. Confirm zero memory leaks or orphaned `ScrollTrigger` instances across client-side route transitions.
