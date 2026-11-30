import { useSyncExternalStore } from 'react';

export interface ViewportProfile {
  isMobile: boolean;
  isPortrait: boolean;
  isCompactHeight: boolean;
  reducedMotion: boolean;
}

const SERVER_SNAPSHOT: ViewportProfile = {
  isMobile: false,
  isPortrait: false,
  isCompactHeight: false,
  reducedMotion: false,
};

let cachedProfile: ViewportProfile | null = null;
const listeners = new Set<() => void>();
let detachGlobalListeners: (() => void) | null = null;

function computeProfile(): ViewportProfile {
  if (typeof window === 'undefined') {
    return SERVER_SNAPSHOT;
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

function getSnapshot(): ViewportProfile {
  if (!cachedProfile) {
    cachedProfile = computeProfile();
  }
  return cachedProfile;
}

function getServerSnapshot(): ViewportProfile {
  return SERVER_SNAPSHOT;
}

function attachGlobalListeners(): () => void {
  let rafId = 0;

  const commit = () => {
    rafId = 0;
    const next = computeProfile();
    const prev = cachedProfile;
    if (
      prev &&
      prev.isMobile === next.isMobile &&
      prev.isPortrait === next.isPortrait &&
      prev.isCompactHeight === next.isCompactHeight &&
      prev.reducedMotion === next.reducedMotion
    ) {
      return;
    }
    cachedProfile = next;
    listeners.forEach((listener) => listener());
  };

  const scheduleUpdate = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(commit);
  };

  // Refresh snapshot in case viewport changed while zero subscribers were mounted
  commit();

  const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarseMq = window.matchMedia('(pointer: coarse)');
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  motionMq.addEventListener('change', scheduleUpdate);
  coarseMq.addEventListener('change', scheduleUpdate);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', scheduleUpdate);
    motionMq.removeEventListener('change', scheduleUpdate);
    coarseMq.removeEventListener('change', scheduleUpdate);
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1 && typeof window !== 'undefined') {
    detachGlobalListeners = attachGlobalListeners();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && detachGlobalListeners) {
      detachGlobalListeners();
      detachGlobalListeners = null;
    }
  };
}

export function useViewportProfile(): ViewportProfile {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
