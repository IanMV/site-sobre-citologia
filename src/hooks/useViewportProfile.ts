import { useEffect, useState } from 'react';

export interface ViewportProfile {
  isMobile: boolean;
  isPortrait: boolean;
  reducedMotion: boolean;
}

function readProfile(): ViewportProfile {
  if (typeof window === 'undefined') {
    return { isMobile: false, isPortrait: false, reducedMotion: false };
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    isMobile: w < 768 || (coarse && w < 1024),
    isPortrait: h > w,
    reducedMotion,
  };
}

export function useViewportProfile(): ViewportProfile {
  const [profile, setProfile] = useState<ViewportProfile>(() => readProfile());

  useEffect(() => {
    const update = () => setProfile(readProfile());
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', update, { passive: true });
    motionMq.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      motionMq.removeEventListener('change', update);
    };
  }, []);

  return profile;
}
