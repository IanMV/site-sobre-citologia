export function CanvasSceneFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full w-full items-center justify-center bg-[#020306]"
    >
      <div className="reticle-box flex flex-col items-center gap-3 border border-white/15 bg-[#020306]/90 px-6 py-5 font-mono">
        <div className="relative h-9 w-9">
          <span className="absolute inset-0 animate-ping border border-[#6699ff]/50" />
          <span className="absolute inset-1.5 animate-spin border border-white/80 border-t-transparent" />
        </div>
        <div className="text-[10px] tracking-[0.22em] text-[#99ccff]">
          ✦ INICIALIZANDO MOTOR 3D
        </div>
        <div className="text-[11px] uppercase tracking-widest text-white/90">
          Carregando laboratório...
        </div>
      </div>
    </div>
  );
}

export function PanelLoadingFallback({
  label = 'Carregando painel...',
  wide = false,
}: {
  label?: string;
  wide?: boolean;
}) {
  return (
    <aside
      role="status"
      aria-live="polite"
      className={`reticle-box pointer-events-auto absolute inset-x-0 bottom-0 z-30 flex flex-col gap-3 border-t border-white/20 bg-[#020306]/95 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] font-mono shadow-2xl backdrop-blur-md md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:border md:pb-5 ${
        wide ? 'md:w-[520px]' : 'md:w-[410px]'
      }`}
    >
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#99ccff]">
        <span className="h-2 w-2 animate-pulse bg-[#6699ff]" />
        <span>{label}</span>
      </div>
      <div className="space-y-2.5">
        <div className="h-4 w-2/3 animate-pulse bg-white/10" />
        <div className="h-3 w-full animate-pulse bg-white/[0.06]" />
        <div className="h-3 w-5/6 animate-pulse bg-white/[0.06]" />
        <div className="h-24 w-full animate-pulse border border-white/10 bg-white/[0.04]" />
      </div>
    </aside>
  );
}
