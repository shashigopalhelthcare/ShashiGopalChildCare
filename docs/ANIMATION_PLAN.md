# Animation Plan & Implemented Motion System

**Philosophy:** *Restrained, Purpose-Driven Motion*  
One coherent, editorial motion language shared across all public pages and both languages (`en` and `hi`), prioritizing immediate readability, zero scroll hijacking, and battery-friendly off-screen pausing.

---

## 1. Global Motion Tokens (`src/lib/motion.ts`)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `EASE_EDITORIAL` | `[0.22, 1, 0.36, 1]` | Smooth deceleration for reveals, drawers, and page transitions |
| `DURATION.fast` | `0.22s` | Page transitions (`template.tsx`), language pill, lightbox backdrop |
| `DURATION.base` | `0.45s` | Scroll reveals (`Reveal`), hero text stagger, sapling growth |
| `DURATION.slow` | `0.65s` | `₹1` coin reveal, Cleanest sweeping reveal, Purest water reveal |
| `VIEWPORT_ONCE` | `{ once: true, amount: 0.15 }` | Triggers content reveals once without re-trigger jitter |

---

## 2. Initiative-Specific Animation Identities

1. **Homepage (`/`):** `HeartbeatToLeaf` GSAP SVG path draw (restrained red pulse transitioning into subtle green leaf) + staggered hero text + `₹1` coin reveal.
2. **Shashi Gopal Health Care (`/childcare`):** Heartbeat-inspired hero entrance (`ChildcareHero`), GSAP `ScrollTrigger` vertical `JourneyTimeline`, and subtle icon hover scale.
3. **Daily ₹1 Checkup:** Gold `₹1` medallion `rotateY` reveal (`CoinReveal`) with gentle hover/tap response.
4. **Akshya Patra (`/akshya-patra`):** Layered `CowFeedingScene` with scroll-triggered fodder fill, gentle head/ear/tail/grass motion, and interactive **Daylight Feeding | Night Care (24×7)** cycle. Ambient loops pause automatically when off-screen via `ScrollTrigger`.
5. **Mission 2040 (`/mission-2040`):**
   - `CityTransformation` 3-stage interactive & scroll-linked Bilaspur-inspired illustration (`Full | Cleanest | Greenest | Purest`).
   - **Cleanest:** Sweeping horizontal `clipPath` reveal (`PillarReveal variant="cleanest"`).
   - **Greenest:** Upward sapling growth reveal (`PillarReveal variant="greenest"`).
   - **Purest:** Calm water-ripple opacity/scale reveal (`PillarReveal variant="purest"`).
6. **Donation Coming Soon (`/donate`):** `CompassionMotif` — cupped hands with a gently growing plant.
7. **Navdhara Foundation Initiatives (`/foundation/[slug]`):** `FoundationMotif` — lightweight SVG animations for Blood Donation (gentle droplet/pulse), Green Mission (sprouting sapling), Health Camps (caring cross/pulse), Cleanliness Drives (sweeping arc), and Community Welfare (joined circle), alongside migrated `CowFeedingScene` (`animal-welfare`) and `CityTransformation` (`mission-navdhara-2040`).

---

## 3. Performance & Accessibility Safeguards

- **Reduced Motion:** `<MotionConfig reducedMotion="user">` wraps the entire app; all GSAP timelines execute inside `gsap.matchMedia()` checking `(prefers-reduced-motion: no-preference)`.
- **Off-Screen Pausing:** Ambient GSAP loops (`CowFeedingScene`) use a paused timeline toggled by `ScrollTrigger` `onEnter` / `onLeave` / `onEnterBack` / `onLeaveBack`.
- **Clean Teardown:** Every `useEffect` returns `() => mm.revert()` to kill all ScrollTriggers and timelines on unmount.
- **No Layout Shift:** Only GPU-composited `transform`, `opacity`, and `clip-path` are animated; navigation remains immediately interactive at all times.
