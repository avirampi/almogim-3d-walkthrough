import type { RefObject } from 'react';

interface CompassHudProps {
  dialRef: RefObject<HTMLDivElement | null>;
  siteMode: boolean;
  fpsMobile?: boolean;
  hideOnMobile?: boolean;
}

export function CompassHud({ dialRef, siteMode, fpsMobile = false, hideOnMobile = false }: CompassHudProps) {
  return (
    <div
      id="compass-hud"
      className={`fixed z-20 flex-col items-center gap-1.5 pointer-events-none transition-all duration-200 ${
        hideOnMobile ? 'hidden md:flex' : 'flex'
      } ${
        fpsMobile
          ? 'right-3 bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))] md:right-auto md:left-4 md:bottom-4'
          : siteMode
            ? 'left-3 bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))] md:left-[410px] md:bottom-4'
            : 'left-3 bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))] md:left-4 md:bottom-4'
      }`}
    >
      <div className="relative w-11 h-11 md:w-14 md:h-14 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/15 shadow-xl flex items-center justify-center">
        <div
          ref={dialRef}
          id="compass-dial"
          className="relative w-full h-full flex items-center justify-center transition-transform duration-75"
        >
          <span className="absolute top-0.5 md:top-1 text-[9px] md:text-[10px] font-bold text-rose-400">
            N
          </span>
          <span className="absolute bottom-0.5 md:bottom-1 text-[8px] md:text-[9px] font-semibold text-slate-400">
            S
          </span>
          <span className="absolute right-1 md:right-1.5 text-[8px] md:text-[9px] font-semibold text-slate-400">
            E
          </span>
          <span className="absolute left-1 md:left-1.5 text-[8px] md:text-[9px] font-semibold text-slate-400">
            W
          </span>
          <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none">
            <polygon points="12,3 15,12 12,10 9,12" fill="#f43f5e" />
            <polygon points="12,21 15,12 12,14 9,12" fill="#94a3b8" />
          </svg>
        </div>
      </div>
    </div>
  );
}
