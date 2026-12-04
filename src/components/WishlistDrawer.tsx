import { useRef, useState } from 'react';
import { fmtILS, outdoorLabel, roomColor } from '../domain/explorer';
import { evaluateUnitFinance, type FinanceProfile } from '../domain/finance';
import { localizeFloor, t, type Lang } from '../domain/i18n';
import type { ViewAnalysis } from '../domain/viewAnalysis';
import {
  serializeWinnerPlan,
  type WishlistEntry,
  type WishlistTier,
} from '../domain/winnerState';
import type { CameraMode } from '../types/apartment';
import type { InventoryUnit } from '../types/site';

interface WishlistDrawerProps {
  open: boolean;
  lang: Lang;
  lotteryPosition: number;
  entries: WishlistEntry[];
  takenSet: Set<string>;
  unitById: Record<string, InventoryUnit>;
  viewsById: Record<string, ViewAnalysis>;
  scoresById: Record<string, number>;
  finance: FinanceProfile;
  onClose: () => void;
  onMove: (unitId: string, delta: -1 | 1) => void;
  onUpdate: (unitId: string, patch: Partial<Pick<WishlistEntry, 'tier' | 'note'>>) => void;
  onRemove: (unitId: string) => void;
  onToggleTaken: (unitId: string) => void;
  onImportPlan: (rawJson: string) => boolean;
  onOpenUnit: (unit: InventoryUnit, mode: CameraMode) => void;
}

const TIER_STYLES: Record<WishlistTier, string> = {
  A: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
  B: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
  C: 'bg-slate-500/25 text-slate-200 border-slate-400/40',
};

export function WishlistDrawer({
  open,
  lang,
  lotteryPosition,
  entries,
  takenSet,
  unitById,
  viewsById,
  scoresById,
  finance,
  onClose,
  onMove,
  onUpdate,
  onRemove,
  onToggleTaken,
  onImportPlan,
  onOpenUnit,
}: WishlistDrawerProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  if (!open) return null;

  const availableInList = entries.filter((e) => !takenSet.has(e.id)).length;

  const handleExport = () => {
    const json = serializeWinnerPlan({
      version: 1,
      lotteryPosition,
      takenIds: [...takenSet],
      wishlist: entries,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `almogim-winner-${lotteryPosition}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const rows = entries
      .map((e, i) => {
        const u = unitById[e.id];
        if (!u) return '';
        const fin = evaluateUnitFinance(u, finance);
        const view = viewsById[u.id];
        const taken = takenSet.has(u.id);
        return `<tr style="${taken ? 'opacity:0.45;text-decoration:line-through;' : ''}">
          <td>#${i + 1}</td>
          <td><b>${e.tier}</b></td>
          <td><b>${u.b} · ${u.apt}</b></td>
          <td>${localizeFloor(lang, u.floor)}</td>
          <td>${u.rooms}</td>
          <td>${u.area} + ${u.bal} m²</td>
          <td>${u.store ?? '—'} m² / ${u.park ?? '—'}P</td>
          <td>${u.air} ${view?.openView ? '✓ Open' : view?.facingBuildingId ? `→ ${view.facingBuildingId} (${view.facingDistanceM}m)` : ''}</td>
          <td>${u.price ? fmtILS(u.price) : '—'}</td>
          <td>${fin ? fmtILS(fin.monthlyPayment) + '/mo' : '—'}</td>
          <td>${e.note.replace(/</g, '&lt;')}</td>
        </tr>`;
      })
      .join('');
    const w = window.open('', '_blank', 'width=1000,height=700');
    if (!w) return;
    w.document.write(`<!doctype html><html dir="${lang === 'he' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>Almogim Choosing-Day Sheet #${lotteryPosition}</title>
      <style>body{font-family:system-ui,sans-serif;padding:20px;color:#0f172a}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:start}th{background:#f1f5f9}</style>
      </head><body><h2>${t(lang, 'appTitle')} — ${t(lang, 'wishlistTitle')} (#${lotteryPosition}/325)</h2>
      <p>${availableInList} / ${entries.length} ${lang === 'he' ? 'זמינות מתוך הרשימה' : 'available in your list'} · ${takenSet.size} ${lang === 'he' ? 'סומנו כנבחרות במתחם' : 'marked taken overall'}</p>
      <table><thead><tr><th>#</th><th>Tier</th><th>Unit</th><th>Floor</th><th>Rooms</th><th>Area</th><th>Store/Park</th><th>Air & View</th><th>Price</th><th>Est. Mortgage</th><th>Notes</th></tr></thead><tbody>${rows}</tbody></table>
      <script>window.print();</script></body></html>`);
    w.document.close();
  };

  return (
    <div
      role="dialog"
      aria-label={t(lang, 'wishlistTitle')}
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass w-full max-w-4xl max-h-[88dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-white/10">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <span>★ {t(lang, 'wishlistTitle')}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                #{lotteryPosition} · {availableInList}/{entries.length}
              </span>
            </h2>
            <p className="text-xs text-slate-400">{t(lang, 'wishlistSubtitle')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {entries.length > 0 && (
              <button type="button" onClick={handlePrint} className="btn primary !py-1.5 text-xs">
                🖨 {t(lang, 'printSheet')}
              </button>
            )}
            <button type="button" onClick={handleExport} className="btn !py-1.5 text-xs">
              ⬇ {t(lang, 'exportJson')}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn !py-1.5 text-xs"
            >
              ⬆ {t(lang, 'importJson')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                void file.text().then((txt) => {
                  const ok = onImportPlan(txt);
                  setImportMsg(
                    ok
                      ? lang === 'he'
                        ? 'הרשימה יובאה בהצלחה.'
                        : 'Imported winner plan successfully.'
                      : lang === 'he'
                        ? 'קובץ JSON לא תקין.'
                        : 'Invalid winner plan JSON.',
                  );
                });
              }}
            />
            <button type="button" onClick={onClose} className="btn !py-1.5 text-xs">
              ✕ {t(lang, 'close')}
            </button>
          </div>
        </div>

        {importMsg && (
          <div className="px-5 py-2 text-xs bg-sky-500/15 text-sky-200 border-b border-sky-400/20 flex justify-between">
            <span>{importMsg}</span>
            <button type="button" onClick={() => setImportMsg(null)} className="cursor-pointer">
              ✕
            </button>
          </div>
        )}

        <div className="p-3.5 sm:p-5 overflow-y-auto custom-scroll space-y-2.5">
          {entries.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              {lang === 'he'
                ? 'עדיין לא הוספתם דירות לרשימת העדיפויות. בחרו דירה ולחצו "★ הוסף לעדיפויות" כדי לבנות רשימת גיבוי ליום הבחירה.'
                : 'Your priority wishlist is empty. Select any apartment and click "★ Add to Wishlist" to build a ranked backup list for choosing day.'}
            </div>
          ) : (
            entries.map((entry, idx) => {
              const u = unitById[entry.id];
              if (!u) return null;
              const taken = takenSet.has(u.id);
              const fin = evaluateUnitFinance(u, finance);
              const view = viewsById[u.id];
              const score = scoresById[u.id] ?? 0;

              return (
                <div
                  key={u.id}
                  className={`rounded-xl border p-3 transition ${
                    taken
                      ? 'bg-slate-900/40 border-white/5 opacity-55'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-extrabold text-slate-400 w-6">#{idx + 1}</span>
                      <div className="flex gap-1">
                        {(['A', 'B', 'C'] as WishlistTier[]).map((tier) => (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => onUpdate(u.id, { tier })}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                              entry.tier === tier
                                ? TIER_STYLES[tier]
                                : 'bg-white/5 text-slate-500 border-white/10'
                            }`}
                          >
                            {tier}
                          </button>
                        ))}
                      </div>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: roomColor(u.rooms) }}
                      />
                      <div className="min-w-0">
                        <div className={`text-sm font-bold truncate ${taken ? 'line-through' : ''}`}>
                          {u.b} · {t(lang, 'apt')} {u.apt}{' '}
                          <span className="text-xs font-normal text-slate-400">
                            · {localizeFloor(lang, u.floor)} · {u.rooms} {t(lang, 'rooms')}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {u.area} m² + {u.bal} m² {outdoorLabel(u).toLowerCase()}
                          {u.park ? ` · 🅿 ${u.park}` : ''}
                          {u.price ? ` · ${fmtILS(u.price)}` : ''}
                          {fin ? ` (${fmtILS(fin.monthlyPayment)}/mo)` : ''}
                          {view?.openView ? ` · 👁 ${t(lang, 'openView')}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                        {score}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleTaken(u.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          taken
                            ? 'bg-rose-500/25 text-rose-200 border-rose-400/40'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {taken ? t(lang, 'takenBadge') : t(lang, 'markTaken')}
                      </button>
                      {u.m && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenUnit(u, 'dollhouse');
                          }}
                          className="btn primary !py-1 !px-2 text-[11px]"
                        >
                          3D
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMove(u.id, -1)}
                        className="btn !py-1 !px-1.5 text-[11px] disabled:opacity-30"
                        title="Move up"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={idx === entries.length - 1}
                        onClick={() => onMove(u.id, 1)}
                        className="btn !py-1 !px-1.5 text-[11px] disabled:opacity-30"
                        title="Move down"
                      >
                        ▼
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(u.id)}
                        className="text-slate-400 hover:text-rose-300 px-1 cursor-pointer"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={entry.note}
                    onChange={(e) => onUpdate(u.id, { note: e.target.value })}
                    placeholder={t(lang, 'notePlaceholder')}
                    className="mt-2 w-full bg-slate-900/70 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-amber-400/50"
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
