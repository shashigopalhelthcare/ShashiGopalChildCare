/**
 * Global Motion System Tokens
 * Shared easing curves, durations, and viewport configs across Motion & GSAP.
 */

export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.22,
  base: 0.45,
  slow: 0.65,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.15,
} as const;
