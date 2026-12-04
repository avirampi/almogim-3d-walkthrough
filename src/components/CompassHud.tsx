import type { RefObject } from 'react';

interface CompassHudProps {
  dialRef: RefObject<HTMLDivElement | null>;
  siteMode: boolean;
}

export function CompassHud({ dialRef, siteMode }: CompassHudProps) {
  return (
    <div
      id="compass-hud"
      className={`fixed bottom-4 z-20 flex flex-col items-center gap-1.5 pointer-events-none transition-[left] duration-200 ${
        siteMode ? 'left-4 md:left-[410px]' : 'left-4'
      }`}
    >
      <div className="relative w-14 h-14 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/15 shadow-xl flex items-center justify-center">
        <div
          ref={dialRef}
          id="compass-dial"
          className="relative w-full h-full flex items-center justify-center transition-transform duration-75"
        >
          <span className="absolute top-1 text-[10px] font-bold text-rose-400">N</span>
          <span className="absolute bottom-1 text-[9px] font-semibold text-slate-400">S</span>
          <span className="absolute right-1.5 text-[9px] font-semibold text-slate-400">E</span>
          <span className="absolute left-1.5 text-[9px] font-semibold text-slate-400">W</span>
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
            <polygon points="12,3 15,12 12,10 9,12" fill="#f43f5e" />
            <polygon points="12,21 15,12 12,14 9,12" fill="#94a3b8" />
          </svg>
        </div>
      </div>
    </div>
  );
}
