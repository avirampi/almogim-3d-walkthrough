import { useSyncExternalStore } from 'react';
import type { HintStore } from './hintStore';

interface ModeHintProps {
  store: HintStore;
  siteMode: boolean;
  rightPanelOpen?: boolean;
  hideOnMobile?: boolean;
}

export function ModeHint({ store, siteMode, rightPanelOpen = false, hideOnMobile = false }: ModeHintProps) {
  const text = useSyncExternalStore(store.subscribe, store.get);
  if (!text) return null;
  return (
    <div
      id="mode-hint"
      className={`fixed -translate-x-1/2 z-20 bg-slate-900/85 backdrop-blur-md border border-white/15 text-slate-100 text-[11px] sm:text-xs px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-xl pointer-events-none text-center ${
        siteMode
          ? rightPanelOpen
            ? 'hidden xl:block bottom-4 left-[calc(50%+44px)] max-w-[calc(100vw-888px)] truncate'
            : 'hidden md:block bottom-4 left-[calc(50%+200px)] max-w-[calc(100vw-460px)] truncate'
          : hideOnMobile
            ? 'hidden md:block bottom-4 left-1/2 max-w-[88vw]'
            : 'bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))] md:bottom-4 left-1/2 max-w-[88vw]'
      }`}
    >
      {text}
    </div>
  );
}
