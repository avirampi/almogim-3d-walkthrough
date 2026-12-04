interface ModeHintProps {
  text: string | null;
  siteMode: boolean;
  hideOnMobile?: boolean;
}

export function ModeHint({ text, siteMode, hideOnMobile = false }: ModeHintProps) {
  if (!text) return null;
  return (
    <div
      id="mode-hint"
      className={`fixed -translate-x-1/2 z-20 bg-slate-900/85 backdrop-blur-md border border-white/15 text-slate-100 text-[11px] sm:text-xs px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-xl pointer-events-none text-center max-w-[88vw] ${
        siteMode
          ? 'hidden md:block bottom-4 left-[calc(50%+20px)]'
          : hideOnMobile
            ? 'hidden md:block bottom-4 left-1/2'
            : 'bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))] md:bottom-4 left-1/2'
      }`}
    >
      {text}
    </div>
  );
}
