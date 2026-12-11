import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '../domain/i18n';
import {
  computeTakenIdsFromImport,
  createSampleAvailabilityCsv,
  parseAvailabilityFile,
  parseAvailabilityRows,
  parseDelimitedText,
  type AvailabilityImportMode,
  type ParsedSheetResult,
  type SheetImportMeta,
} from '../domain/spreadsheetImport';
import type { InventoryUnit } from '../types/site';

interface AvailabilityImportModalProps {
  lang: Lang;
  units: InventoryUnit[];
  takenCount: number;
  sheetTakenCount: number;
  activeImport: SheetImportMeta | null;
  onApply: (takenIds: string[], meta: SheetImportMeta) => void;
  onClearAvailability: () => void;
  onClose: () => void;
}

export function AvailabilityImportModal({
  lang,
  units,
  takenCount,
  sheetTakenCount,
  activeImport,
  onApply,
  onClearAvailability,
  onClose,
}: AvailabilityImportModalProps) {
  const he = lang === 'he';
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState<string>('');
  const [pasteText, setPasteText] = useState<string>('');
  const [parsed, setParsed] = useState<ParsedSheetResult | null>(null);
  const [mode, setMode] = useState<AvailabilityImportMode>('available');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  // Once the user picks a mode by hand, re-parsing (e.g. fixing a typo in the paste box) must not
  // silently flip it back to the auto-suggested one.
  const modeTouched = useRef(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const chooseMode = (m: AvailabilityImportMode) => {
    modeTouched.current = true;
    setMode(m);
  };
  const applySuggestedMode = (res: ParsedSheetResult) => {
    setMode((cur) => {
      if (!modeTouched.current) return res.suggestedMode;
      // A hand-picked status mode is only valid while the sheet still has a status column
      return cur === 'status-column' && !res.hasStatusColumn ? res.suggestedMode : cur;
    });
  };

  // Focus management: move focus into the dialog, keep Tab inside it, restore focus on close
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const root = dialogRef.current;
    root?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !root) return;
      const items = [...root.querySelectorAll<HTMLElement>('button, input, textarea, select, [href]')].filter(
        (el) => !el.hasAttribute('disabled') && el.offsetParent !== null,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setBusy(true);
      modeTouched.current = false;
      try {
        const res = await parseAvailabilityFile(file, units);
        setFileName(file.name);
        setParsed(res);
        applySuggestedMode(res);
        if (res.matchedIds.length === 0) {
          setError(
            he
              ? 'לא זוהו דירות תואמות בקובץ. ודא שיש עמודות בניין (A1–D15) ומספר דירה.'
              : 'No matching apartments found in this file. Ensure Building (A1–D15) and Apt columns exist.',
          );
        }
      } catch (e) {
        setParsed(null);
        setFileName('');
        setError(
          he
            ? `שגיאה בקריאת הקובץ: ${e instanceof Error ? e.message : 'פורמט לא נתמך'}`
            : `Failed to read spreadsheet: ${e instanceof Error ? e.message : 'unsupported format'}`,
        );
      } finally {
        setBusy(false);
      }
    },
    [units, he],
  );

  const handlePasteChange = (value: string) => {
    setPasteText(value);
    setError(null);
    if (!value.trim()) {
      setParsed(null);
      setFileName('');
      modeTouched.current = false;
      return;
    }
    const res = parseAvailabilityRows(parseDelimitedText(value), units);
    setFileName(he ? 'טבלה מודבקת' : 'Pasted table');
    setParsed(res);
    applySuggestedMode(res);
  };

  const previewTakenIds = useMemo(() => {
    if (!parsed || parsed.matchedIds.length === 0) return null;
    return computeTakenIdsFromImport(parsed, mode, units);
  }, [parsed, mode, units]);

  const previewAvailableCount = previewTakenIds ? units.length - previewTakenIds.length : 0;

  const handleDownloadSample = () => {
    const csv = createSampleAvailabilityCsv();
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shmurat-almogim-available-sample.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleApply = () => {
    if (!parsed || !previewTakenIds || parsed.matchedIds.length === 0) return;
    onApply(previewTakenIds, {
      fileName: fileName || (he ? 'גיליון מיובא' : 'Imported sheet'),
      mode,
      matchedCount: parsed.matchedIds.length,
      availableCount: previewAvailableCount,
      importedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={he ? 'העלאת גיליון דירות זמינות' : 'Upload available apartments spreadsheet'}
      ref={dialogRef}
      data-testid="availability-import-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-white/15">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-white/10 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span aria-hidden="true">📊</span>
              <span>
                {he ? 'העלאת גיליון דירות זמינות / שנבחרו' : 'Upload Available or Taken Apartments Sheet'}
              </span>
            </h2>
            <p className="text-[11.5px] text-slate-400 mt-0.5">
              {he
                ? 'העלה קובץ Excel / CSV (או הדבק טבלה) והאתר יציג ברשימה ובתלת-ממד רק את הדירות הפנויות.'
                : 'Upload an Excel (.xlsx/.xls) or CSV sheet (or paste rows) to showcase ONLY available apartments in the list & 3D buildings.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={he ? 'סגור' : 'Close'}
            className="btn !py-1 !px-2 text-xs shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto custom-scroll space-y-3.5 text-xs">
          {/* Active imported sheet banner */}
          {(activeImport || sheetTakenCount > 0) && (
            <div className="rounded-xl bg-emerald-500/12 border border-emerald-400/30 px-3 py-2.5 flex items-center justify-between gap-2 flex-wrap">
              <div className="text-[11.5px] text-emerald-200">
                <strong className="font-bold">
                  {he
                    ? `מוצגות ${units.length - takenCount} דירות פנויות מתוך ${units.length}`
                    : `${units.length - takenCount} available of ${units.length} apartments`}
                </strong>
                {activeImport && (
                  <span className="text-emerald-300/80 ms-1.5">({activeImport.fileName})</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClearAvailability();
                  modeTouched.current = false;
                  setParsed(null);
                  setPasteText('');
                  setFileName('');
                }}
                className="btn !py-1 !px-2.5 text-[11px] !border-rose-400/40 !text-rose-200 hover:!bg-rose-500/20"
              >
                {takenCount > sheetTakenCount
                  ? he
                    ? 'נקה גיליון מיובא'
                    : 'Clear imported sheet'
                  : he
                    ? 'איפוס (הצג את כל 406)'
                    : 'Reset (Show all 406)'}
              </button>
            </div>
          )}

          {/* Step 1: Dropzone / File Picker */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void handleFile(f);
            }}
            className={`rounded-xl border-2 border-dashed p-4 text-center transition ${
              dragOver
                ? 'border-amber-400 bg-amber-400/15'
                : 'border-white/15 bg-white/[0.03] hover:border-white/30'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.ods,.csv,.tsv,.txt"
              data-testid="sheet-file-input"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
                e.target.value = '';
              }}
            />
            <div className="text-lg mb-1" aria-hidden="true">
              📁
            </div>
            <div className="font-semibold text-slate-200">
              {busy
                ? he
                  ? 'קורא גיליון...'
                  : 'Parsing spreadsheet...'
                : he
                  ? 'גרור לכאן קובץ Excel (.xlsx / .xls) או CSV'
                  : 'Drop an Excel (.xlsx / .xls) or CSV file here'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {he
                ? 'תומך בכותרות עברית/אנגלית: בניין (A1–D15 או 1–15), דירה, וסטטוס אופציונלי'
                : 'Auto-detects Building (A1–D15 or 1–15), Apt #, combined IDs (A1-48), and optional Status column'}
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                data-autofocus
                onClick={() => fileRef.current?.click()}
                className="btn primary !py-1.5 !px-3 text-xs"
              >
                {he ? 'בחר קובץ מהמחשב' : 'Choose File'}
              </button>
              <button
                type="button"
                onClick={handleDownloadSample}
                className="btn !py-1.5 !px-3 text-xs"
              >
                {he ? 'הורד קובץ דוגמה (CSV)' : 'Download Sample CSV'}
              </button>
            </div>
          </div>

          {/* Alternative: Paste directly from Excel / WhatsApp / Sheets */}
          <div>
            <label htmlFor="sheet-paste-area" className="block text-[11px] font-semibold text-slate-300 mb-1">
              {he
                ? 'או הדבק ישירות מ-Excel / Google Sheets / וואטסאפ:'
                : 'Or paste directly from Excel, Google Sheets, or WhatsApp:'}
            </label>
            <textarea
              id="sheet-paste-area"
              data-testid="sheet-paste-area"
              rows={3}
              value={pasteText}
              onChange={(e) => handlePasteChange(e.target.value)}
              placeholder={
                he
                  ? 'דוגמה:\nבניין,דירה\nA1,45\nA7,60\nC14,9'
                  : 'Example:\nBuilding,Apt\nA1,45\nA7,60\nC14,9'
              }
              className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60 font-mono"
            />
          </div>

          {/* Mode Selector: What does the uploaded list represent? */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-300">
              {he ? 'מה מופיע ברשימה שהעלית?' : 'What does your list represent?'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="mode-available"
                aria-pressed={mode === 'available'}
                onClick={() => chooseMode('available')}
                className={`text-start p-2.5 rounded-xl border transition cursor-pointer ${
                  mode === 'available'
                    ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-100'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <span>✅</span>
                  <span>{he ? 'דירות שנותרו / זמינות' : 'Leftover / Available units'}</span>
                </div>
                <div className="text-[10.5px] text-slate-400 mt-0.5">
                  {he
                    ? 'מציג רק את הדירות שבקובץ ומסתיר את כל השאר'
                    : 'Showcases ONLY units in this sheet; hides all others'}
                </div>
              </button>

              <button
                type="button"
                data-testid="mode-taken"
                aria-pressed={mode === 'taken'}
                onClick={() => chooseMode('taken')}
                className={`text-start p-2.5 rounded-xl border transition cursor-pointer ${
                  mode === 'taken'
                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-100'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <span>🚫</span>
                  <span>{he ? 'דירות תפוסות / שנמכרו' : 'Selected / Taken units'}</span>
                </div>
                <div className="text-[10.5px] text-slate-400 mt-0.5">
                  {he
                    ? 'מסמן אותן כתפוסות ומציג רק את כל הדירות שנותרו'
                    : 'Marks these as taken & showcases remaining available units'}
                </div>
              </button>
            </div>

            {parsed?.hasStatusColumn && (
              <button
                type="button"
                aria-pressed={mode === 'status-column'}
                onClick={() => chooseMode('status-column')}
                className={`w-full text-start p-2.5 rounded-xl border transition cursor-pointer ${
                  mode === 'status-column'
                    ? 'bg-sky-500/20 border-sky-400/70 text-sky-100'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="font-bold text-xs">
                  🔎 {he ? 'זוהתה עמודת סטטוס (זמינה / נמכרה)' : 'Auto-detected Status Column (Available / Sold)'}
                </div>
                <div className="text-[10.5px] text-slate-400 mt-0.5">
                  {he
                    ? `${parsed.explicitAvailableIds.length} זמינות · ${parsed.explicitTakenIds.length} נמכרו`
                    : `${parsed.explicitAvailableIds.length} available · ${parsed.explicitTakenIds.length} taken`}
                </div>
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3 py-2 text-rose-200 text-[11.5px]">
              {error}
            </div>
          )}

          {/* Live Match Preview */}
          {parsed && parsed.matchedIds.length > 0 && (
            <div
              data-testid="sheet-preview"
              className="rounded-xl bg-slate-900/70 border border-white/10 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-bold text-slate-100">
                  {he
                    ? `זוהו ${parsed.matchedIds.length} דירות מתוך ${parsed.totalRows} שורות`
                    : `Matched ${parsed.matchedIds.length} apartments (${parsed.totalRows} rows)`}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/35">
                  {he
                    ? `יוצגו ${previewAvailableCount} דירות זמינות`
                    : `Will showcase ${previewAvailableCount} available`}
                </span>
              </div>

              <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto custom-scroll">
                {parsed.matchedIds.slice(0, 36).map((id) => (
                  <span
                    key={id}
                    className="px-1.5 py-0.5 rounded bg-white/10 text-[10.5px] font-mono text-slate-200"
                    dir="ltr"
                  >
                    {id}
                  </span>
                ))}
                {parsed.matchedIds.length > 36 && (
                  <span className="px-1.5 py-0.5 text-[10.5px] text-slate-400">
                    +{parsed.matchedIds.length - 36} {he ? 'נוספות' : 'more'}
                  </span>
                )}
              </div>

              {parsed.unmatchedCount > 0 && (
                <div className="text-[10.5px] text-amber-300/90 pt-1 border-t border-white/10">
                  {he
                    ? `⚠️ ${parsed.unmatchedCount} שורות לא זוהו וידולגו (${parsed.unmatchedSamples.slice(0, 3).join(', ')})`
                    : `⚠️ ${parsed.unmatchedCount} unrecognized row(s) skipped (${parsed.unmatchedSamples.slice(0, 3).join(', ')})`}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/10 flex items-center justify-end gap-2 bg-slate-950/40">
          <button type="button" onClick={onClose} className="btn !py-1.5 !px-3 text-xs">
            {he ? 'ביטול' : 'Cancel'}
          </button>
          <button
            type="button"
            data-testid="sheet-apply-btn"
            disabled={!parsed || parsed.matchedIds.length === 0}
            onClick={handleApply}
            className="btn primary !py-1.5 !px-4 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {he
              ? `החל והצג זמינות בלבד${previewAvailableCount ? ` (${previewAvailableCount})` : ''}`
              : `Showcase Available Only${previewAvailableCount ? ` (${previewAvailableCount})` : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}
