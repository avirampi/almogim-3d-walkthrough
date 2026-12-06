import { useEffect } from 'react';
import { t, type Lang } from '../domain/i18n';

interface UndoToastProps {
  lang: Lang;
  message: string;
  /** Changes on every new toast so the auto-hide timer restarts. */
  stamp: number;
  canUndo: boolean;
  onUndo: () => void;
  onDismiss: () => void;
}

/** Small "C14-13 marked taken · Undo" toast that hides itself after 6 seconds. */
export function UndoToast({ lang, message, stamp, canUndo, onUndo, onDismiss }: UndoToastProps) {
  useEffect(() => {
    const id = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(id);
  }, [stamp, onDismiss]);

  return (
    <div
      role="status"
      data-testid="undo-toast"
      className="glass fixed z-[60] top-[64px] start-1/2 -translate-x-1/2 rtl:translate-x-1/2 px-3.5 py-2 flex items-center gap-3 text-[13px]"
    >
      <span>{message}</span>
      {canUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="font-bold text-amber-300 hover:underline cursor-pointer"
        >
          {t(lang, 'undo')}
        </button>
      )}
      <button
        type="button"
        aria-label={t(lang, 'close')}
        onClick={onDismiss}
        className="text-slate-400 hover:text-white cursor-pointer"
      >
        ✕
      </button>
    </div>
  );
}
