'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

/**
 * Navigation loader scoped strictly to the Admin CMS <main> content area.
 * Keeps the sidebar visible and interactive while displaying the centered
 * branded logo + ECG heartbeat loader inside <main> during route transitions.
 */
function AdminMainNavigationLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [phase, setPhase] = useState<'idle' | 'bar' | 'overlay'>('idle');
  const overlayTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (overlayTimerRef.current !== null) {
      window.clearTimeout(overlayTimerRef.current);
      overlayTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimers();
    setPhase('idle');
  }, [pathname, searchParams]);

  useEffect(() => {
    const startNavigation = () => {
      clearTimers();
      setPhase('bar');

      overlayTimerRef.current = window.setTimeout(() => {
        setPhase('overlay');
      }, 150);

      safetyTimerRef.current = window.setTimeout(() => {
        clearTimers();
        setPhase('idle');
      }, 8000);
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      if (
        anchor.hasAttribute('download') ||
        anchor.getAttribute('data-no-nav-loader') === 'true'
      ) {
        return;
      }

      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;

      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }

      startNavigation();
    };

    const handlePopState = () => {
      clearTimers();
      setPhase('idle');
    };

    document.addEventListener('click', handleClick, true);
    window.addEventListener('popstate', handlePopState);

    return () => {
      clearTimers();
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  if (phase === 'idle') return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[3px] overflow-hidden bg-purple/15"
      >
        <div
          className="h-full w-2/5 bg-purple"
          style={{ animation: 'sg-nav-progress 1.1s ease-in-out infinite' }}
        />
      </div>

      {phase === 'overlay' ? (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center bg-ivory/92 backdrop-blur-[1px] transition-opacity duration-200"
          aria-live="polite"
          aria-busy="true"
        >
          <BrandedLoader variant="fullscreen" className="min-h-0 bg-transparent" />
        </div>
      ) : null}
    </>
  );
}

export function AdminMainNavigationLoader() {
  return (
    <Suspense fallback={null}>
      <AdminMainNavigationLoaderInner />
    </Suspense>
  );
}
