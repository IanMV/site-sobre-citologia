import { useEffect, useState } from 'react';

export interface ViewportProfile {
  isMobile: boolean;
  isPortrait: boolean;
  isCompactHeight: boolean;
  reducedMotion: boolean;
}

function readProfile(): ViewportProfile {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isPortrait: false,
      isCompactHeight: false,
      reducedMotion: false,
    };
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    isMobile: w < 768 || (coarse && w < 1024),
    isPortrait: h > w,
    isCompactHeight: h < 720,
    reducedMotion,
  };
}

export function useViewportProfile(): ViewportProfile {
  const [profile, setProfile] = useState<ViewportProfile>(() => readProfile());

  useEffect(() => {
    let rafId = 0;

    const commit = () => {
      rafId = 0;
      const next = readProfile();
      setProfile((prev) =>
        prev.isMobile === next.isMobile &&
        prev.isPortrait === next.isPortrait &&
        prev.isCompactHeight === next.isCompactHeight &&
        prev.reducedMotion === next.reducedMotion
          ? prev
          : next,
      );
    };

    const scheduleUpdate = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(commit);
    };

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    motionMq.addEventListener('change', scheduleUpdate);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleUpdate);
      motionMq.removeEventListener('change', scheduleUpdate);
    };
  }, []);

  return profile;
}
