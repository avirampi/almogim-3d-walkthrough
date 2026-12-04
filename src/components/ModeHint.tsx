interface ModeHintProps {
  text: string | null;
  siteMode: boolean;
}

export function ModeHint({ text, siteMode }: ModeHintProps) {
  if (!text) return null;
  return (
    <div
      id="mode-hint"
      className={`fixed bottom-4 -translate-x-1/2 z-20 bg-slate-900/85 backdrop-blur-md border border-white/15 text-slate-100 text-xs px-4 py-2 rounded-full shadow-xl pointer-events-none text-center max-w-[90vw] ${
        siteMode ? 'left-1/2 md:left-[calc(50%+20px)]' : 'left-1/2'
      }`}
    >
      {text}
    </div>
  );
}
