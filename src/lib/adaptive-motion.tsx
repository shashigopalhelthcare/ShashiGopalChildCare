'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { MotionConfig } from 'motion/react';

export type MotionTier = 'enhanced' | 'lightweight' | 'minimal';
export type MotionPref = 'auto' | 'minimal';

interface AdaptiveMotionContextValue {
  tier: MotionTier;
  preference: MotionPref;
  setPreference: (pref: MotionPref) => void;
}

const AdaptiveMotionContext = createContext<AdaptiveMotionContextValue>({
  tier: 'lightweight',
  preference: 'auto',
  setPreference: () => {},
});

const STORAGE_KEY = 'sg_motion_pref';

function detectInitialTier(pref: MotionPref): MotionTier {
  if (typeof window === 'undefined') return 'lightweight';
  if (pref === 'minimal') return 'minimal';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return 'minimal';

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  if (nav.connection?.saveData) return 'minimal';

  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;

  if (cores <= 2 || memory <= 2) return 'minimal';
  if (cores <= 4 || memory <= 4 || window.innerWidth < 768) return 'lightweight';

  return 'enhanced';
}

export function AdaptiveMotionProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<MotionPref>('auto');
  const [tier, setTier] = useState<MotionTier>('lightweight');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const initialPref: MotionPref = saved === 'minimal' ? 'minimal' : 'auto';
    setPreferenceState(initialPref);
    const detected = detectInitialTier(initialPref);
    setTier(detected);

    // Lightweight observed FPS check on mount: downgrade enhanced -> lightweight if slow
    if (detected !== 'enhanced') return;

    let frames = 0;
    let start = performance.now();
    let rafId = 0;

    const measure = (now: number) => {
      frames += 1;
      if (frames >= 12) {
        const avgFrameMs = (now - start) / frames;
        if (avgFrameMs > 28) {
          setTier('lightweight');
        }
        return;
      }
      rafId = window.requestAnimationFrame(measure);
    };

    rafId = window.requestAnimationFrame((t) => {
      start = t;
      rafId = window.requestAnimationFrame(measure);
    });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motionTier = tier;
  }, [tier]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setTier(detectInitialTier(preference));
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [preference]);

  const setPreference = useCallback((nextPref: MotionPref) => {
    setPreferenceState(nextPref);
    window.localStorage.setItem(STORAGE_KEY, nextPref);
    setTier(detectInitialTier(nextPref));
  }, []);

  return (
    <AdaptiveMotionContext.Provider value={{ tier, preference, setPreference }}>
      <MotionConfig reducedMotion={tier === 'minimal' ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </AdaptiveMotionContext.Provider>
  );
}

export function useAdaptiveMotion() {
  return useContext(AdaptiveMotionContext);
}
