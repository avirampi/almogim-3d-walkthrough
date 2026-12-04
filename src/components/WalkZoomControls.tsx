interface WalkZoomControlsProps {
  fov: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export function WalkZoomControls({ fov, onZoomIn, onZoomOut, onReset }: WalkZoomControlsProps) {
  return (
    <div
      role="group"
      aria-label="Walk mode zoom controls"
      className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.2rem)] right-3 md:bottom-4 md:right-auto md:left-[76px] z-20 flex items-center gap-1 bg-slate-900/85 backdrop-blur-md border border-white/15 rounded-xl p-1 shadow-xl text-white"
    >
      <button
        type="button"
        onClick={onZoomOut}
        title="Zoom out (wider view, - key or scroll down)"
        aria-label="Zoom out"
        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 active:bg-white/25 text-base font-bold leading-none flex items-center justify-center transition cursor-pointer"
      >
        −
      </button>
      <button
        type="button"
        onClick={onReset}
        title="Reset Walk zoom to wide default (70°)"
        aria-label="Reset walk zoom"
        className="px-2 h-8 rounded-lg hover:bg-white/10 text-[11px] font-semibold tabular-nums text-slate-200 transition cursor-pointer"
      >
        {Math.round(fov)}°
      </button>
      <button
        type="button"
        onClick={onZoomIn}
        title="Zoom in (+ key or scroll up)"
        aria-label="Zoom in"
        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 active:bg-white/25 text-base font-bold leading-none flex items-center justify-center transition cursor-pointer"
      >
        +
      </button>
    </div>
  );
}
