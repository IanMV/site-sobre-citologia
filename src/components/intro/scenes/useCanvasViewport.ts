export interface CanvasViewportState {
  width: number;
  height: number;
  dpr: number;
  isMobile: boolean;
}

/**
 * Shared responsive canvas sizer with conservative mobile DPR cap (1.25x)
 * and rAF-debounced resize handling for all 2D intro scenes.
 */
export function attachResponsiveCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  onResize?: (state: CanvasViewportState) => void,
): { getState: () => CanvasViewportState; cleanup: () => void } {
  const state: CanvasViewportState = {
    width: 0,
    height: 0,
    dpr: 1,
    isMobile: false,
  };

  let rafId = 0;

  const measure = (notify: boolean) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2);

    state.width = width;
    state.height = height;
    state.dpr = dpr;
    state.isMobile = isMobile;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (notify) {
      onResize?.(state);
    }
  };

  const handleResize = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => measure(true));
  };

  measure(false);
  window.addEventListener('resize', handleResize, { passive: true });

  return {
    getState: () => state,
    cleanup: () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    },
  };
}
