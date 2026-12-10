import { FLOOR_H, baseFloor } from '../domain/explorer';
import { localizeFloor, type Lang } from '../domain/i18n';
import { compass8Label } from '../domain/orientation';
import type { ViewAnalysis } from '../domain/viewAnalysis';
import type { BalconyViewInfo } from '../types/apartment';
import type { BuildingDef, InventoryUnit } from '../types/site';

interface BalconyViewHudProps {
  lang: Lang;
  balcony: BalconyViewInfo;
  unit: InventoryUnit | null;
  building: BuildingDef | null;
  view: ViewAnalysis | null;
  showNeighbors: boolean;
  canStepUp: boolean;
  canStepDown: boolean;
  onStepFloor: (delta: 1 | -1) => void;
  onToggleNeighbors: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetLook: () => void;
  onExit: () => void;
}

export function BalconyViewHud({
  lang,
  balcony,
  unit,
  building,
  view,
  showNeighbors,
  canStepUp,
  canStepDown,
  onStepFloor,
  onToggleNeighbors,
  onZoomIn,
  onZoomOut,
  onResetLook,
  onExit,
}: BalconyViewHudProps) {
  const he = lang === 'he';
  const elevM = building
    ? Math.round((balcony.floor - baseFloor(building)) * FLOOR_H + 1.65)
    : Math.max(2, Math.round(balcony.floor * FLOOR_H + 1.65));

  return (
    <div
      data-testid="balcony-view-hud"
      className="fixed z-30 top-[62px] md:top-3 left-1/2 md:left-[calc(50%+140px)] -translate-x-1/2 max-w-[calc(100vw-1.5rem)] md:max-w-[calc(100vw-580px)] pointer-events-auto"
    >
      <div className="glass px-3 py-2 flex flex-wrap items-center justify-center gap-2 text-xs shadow-2xl border-amber-400/40">
        {/* Title & Elevation */}
        <div className="flex items-center gap-2 pe-1">
          <span className="text-base" aria-hidden="true">
            🌅
          </span>
          <div className="leading-tight">
            <div className="font-bold text-amber-200 flex items-center gap-1.5">
              <span>
                {balcony.buildingId} · {he ? `דירה ${balcony.apt}` : `Apt ${balcony.apt}`}
              </span>
              <span className="text-slate-300 font-semibold">
                {localizeFloor(lang, balcony.floor)} (~{elevM}m)
              </span>
            </div>
            <div className="text-[10.5px] text-slate-300 flex flex-wrap items-center gap-1.5">
              <span>
                {he ? 'כיוון' : 'Facing'} {compass8Label(balcony.bearingDeg)} (
                {Math.round(balcony.bearingDeg)}°)
              </span>
              {view && view.seaView === 'direct' && (
                <span className="px-1.5 py-0.2 rounded bg-sky-500/25 text-sky-200 font-semibold">
                  🌊 {he ? `נוף פתוח לים (${view.seaViewPct}%)` : `Sea view (${view.seaViewPct}%)`}
                </span>
              )}
              {view && view.seaView === 'partial' && (
                <span className="px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-200 font-semibold">
                  🌊 {he ? `הצצה לים (${view.seaViewPct}%)` : `Partial sea (${view.seaViewPct}%)`}
                </span>
              )}
              {view && view.seaView === 'none' && view.parkView && (
                <span className="px-1.5 py-0.2 rounded bg-emerald-500/25 text-emerald-200 font-semibold">
                  🌳 {he ? 'נוף פתוח לפארק' : 'Park frontage'}
                </span>
              )}
              {unit && (
                <span className="text-slate-400">
                  · {unit.rooms} {he ? 'חד׳' : 'rm'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Floor Elevator Stepper (ride up/down the exact stack to check sea clearance!) */}
        <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5 border border-white/10">
          <button
            type="button"
            disabled={!canStepDown}
            onClick={() => onStepFloor(-1)}
            title={he ? 'רד קומה אחת' : 'Step down 1 floor'}
            className="btn !py-1 !px-2 text-[11px] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ▼ {he ? 'קומה' : 'Fl−'}
          </button>
          <button
            type="button"
            disabled={!canStepUp}
            onClick={() => onStepFloor(1)}
            title={he ? 'עלה קומה אחת' : 'Step up 1 floor'}
            className="btn !py-1 !px-2 text-[11px] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ▲ {he ? 'קומה' : 'Fl+'}
          </button>
        </div>

        {/* Toggle Future Neighbor Towers A/B Comparison */}
        <button
          type="button"
          onClick={onToggleNeighbors}
          title={he ? 'הצג/הסתר מגדלים עתידיים מסביב' : 'Compare with/without future neighbor towers'}
          className={`btn !py-1 !px-2 text-[11px] ${
            showNeighbors ? '!bg-emerald-500/20 !text-emerald-200 !border-emerald-400/40' : 'text-slate-300'
          }`}
        >
          🏘{' '}
          {he
            ? showNeighbors
              ? 'שכנים: מוצגים'
              : 'שכנים: מוסתרים'
            : showNeighbors
              ? 'Neighbors: On'
              : 'Neighbors: Off'}
        </button>

        {/* Telephoto / Wide FOV Zoom + Reset */}
        <div className="hidden sm:flex items-center gap-1 bg-white/5 rounded-lg p-0.5 border border-white/10">
          <button
            type="button"
            onClick={onZoomOut}
            aria-label={he ? 'התרחקות' : 'Zoom out'}
            className="btn !py-1 !px-2 text-[11px]"
          >
            −
          </button>
          <button
            type="button"
            onClick={onResetLook}
            title={he ? 'אפס מבט' : 'Reset look & zoom'}
            className="px-1.5 text-[10.5px] font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            {balcony.fov}°
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            aria-label={he ? 'התקרבות' : 'Zoom in'}
            className="btn !py-1 !px-2 text-[11px]"
          >
            +
          </button>
        </div>

        {/* Exit Balcony View */}
        <button
          type="button"
          data-testid="exit-balcony-btn"
          onClick={onExit}
          className="btn primary !py-1 !px-2.5 text-[11px]"
        >
          ✕ {he ? 'חזרה למבט על' : 'Exit Balcony'}
        </button>
      </div>
    </div>
  );
}
