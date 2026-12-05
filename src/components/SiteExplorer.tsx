import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  floorShort,
  fmtILS,
  fmtM,
  getAvailableBuildingCounts,
  getAvailableFloors,
  groupUnits,
  isFiltered,
  matchesFilters,
  roomColor,
  SORTS,
} from '../domain/explorer';
import { evaluateUnitFinance, type FinanceProfile } from '../domain/finance';
import { localizeFloor, localizeOutdoor, sqmUnit, t, type Lang } from '../domain/i18n';
import type { PreferenceWeights, SmartBadge } from '../domain/viewAnalysis';
import type { EngineSnapshot } from '../types/apartment';
import type {
  BuildingDef,
  CardinalDir,
  ExplorerFilters,
  GroupKey,
  InventoryUnit,
  SortKey,
  UnitKind,
} from '../types/site';
import { BudgetPanel } from './BudgetPanel';
import { SunPanel } from './SunPanel';

interface SiteExplorerProps {
  lang: Lang;
  onToggleLang: () => void;
  units: InventoryUnit[];
  buildings: BuildingDef[];
  bldById: Record<string, BuildingDef>;
  filters: ExplorerFilters;
  hideTaken: boolean;
  fitsBudgetOnly: boolean;
  takenSet: Set<string>;
  wishlistIds: Set<string>;
  scoresById: Record<string, number>;
  badgesById: Record<string, SmartBadge[]>;
  lotteryPosition: number;
  finance: FinanceProfile;
  weights: PreferenceWeights;
  selectedUnit: InventoryUnit | null;
  selectedBuilding: string | null;
  compareIds: string[];
  snapshot: EngineSnapshot;
  mobileSheetOpen: boolean;
  onMobileSheetChange: (open: boolean) => void;
  onFiltersChange: (next: ExplorerFilters) => void;
  onHideTakenChange: (v: boolean) => void;
  onFitsBudgetOnlyChange: (v: boolean) => void;
  onLotteryPositionChange: (pos: number) => void;
  onFinanceChange: (next: FinanceProfile) => void;
  onWeightsChange: (next: PreferenceWeights) => void;
  onResetFilters: () => void;
  onSelectUnit: (unit: InventoryUnit) => void;
  onOpenUnit: (unit: InventoryUnit) => void;
  onSelectBuilding: (bid: string) => void;
  onOpenModels: () => void;
  onOpenCompare: () => void;
  onOpenWishlist: () => void;
  onOpenSurroundings: () => void;
  onToggleNeighbors: () => void;
  onSunDate: (iso: string) => void;
  onSunHour: (h: number) => void;
}

const SUN_ICON = (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path
      strokeLinecap="round"
      d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"
    />
  </svg>
);

const BADGE_TONE: Record<SmartBadge['tone'], string> = {
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
  sky: 'bg-sky-500/15 text-sky-300 border-sky-400/25',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
  violet: 'bg-violet-500/15 text-violet-300 border-violet-400/25',
};

const AIR_DIRS: CardinalDir[] = ['N', 'E', 'S', 'W'];
const FLOORS = Array.from({ length: 19 }, (_, i) => i - 1);

export function SiteExplorer({
  lang,
  onToggleLang,
  units,
  buildings,
  bldById,
  filters,
  hideTaken,
  fitsBudgetOnly,
  takenSet,
  wishlistIds,
  scoresById,
  badgesById,
  lotteryPosition,
  finance,
  weights,
  selectedUnit,
  selectedBuilding,
  compareIds,
  snapshot,
  mobileSheetOpen,
  onMobileSheetChange,
  onFiltersChange,
  onHideTakenChange,
  onFitsBudgetOnlyChange,
  onLotteryPositionChange,
  onFinanceChange,
  onWeightsChange,
  onResetFilters,
  onSelectUnit,
  onOpenUnit,
  onSelectBuilding,
  onOpenModels,
  onOpenCompare,
  onOpenWishlist,
  onOpenSurroundings,
  onToggleNeighbors,
  onSunDate,
  onSunHour,
}: SiteExplorerProps) {
  const [tab, setTab] = useState<'units' | 'buildings'>('units');
  const [showSiteSun, setShowSiteSun] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const roomValues = useMemo(() => [...new Set(units.map((u) => u.rooms))].sort((a, b) => a - b), [units]);
  const targetUnits = useMemo(() => units.filter((u) => u.target), [units]);
  const availableTargetCount = useMemo(
    () => targetUnits.filter((u) => !takenSet.has(u.id)).length,
    [targetUnits, takenSet],
  );
  const activeFilterFlag = isFiltered(filters) || hideTaken || fitsBudgetOnly;

  const extraPredicate = useCallback(
    (u: InventoryUnit) => {
      if (hideTaken && takenSet.has(u.id)) return false;
      if (fitsBudgetOnly) {
        const fin = evaluateUnitFinance(u, finance);
        if (!fin || fin.fit === 'over') return false;
      }
      return true;
    },
    [hideTaken, takenSet, fitsBudgetOnly, finance],
  );

  // Cascading dropdown options: narrow Building & Floor selectors to options available under the other active filters
  const availableCountByBldg = useMemo(
    () => getAvailableBuildingCounts(units, filters, extraPredicate),
    [units, filters, extraPredicate],
  );
  const availableBuildings = useMemo(
    () => buildings.filter((b) => (availableCountByBldg[b.id] ?? 0) > 0),
    [buildings, availableCountByBldg],
  );
  const availableFloors = useMemo(() => {
    const fl = getAvailableFloors(units, filters, extraPredicate);
    return fl.length > 0 ? fl : FLOORS;
  }, [units, filters, extraPredicate]);

  // If the currently selected building no longer has any matching units after another filter changed, auto-reset it to All
  useEffect(() => {
    if (filters.b && !(availableCountByBldg[filters.b] > 0)) {
      onFiltersChange({ ...filters, b: '' });
    }
  }, [filters, availableCountByBldg, onFiltersChange]);

  const filtered = useMemo(() => {
    const base = units.filter((u) => matchesFilters(u, filters) && extraPredicate(u));
    if (filters.sort === 'score-desc') {
      return base.sort((a, b) => (scoresById[b.id] ?? 0) - (scoresById[a.id] ?? 0) || SORTS['rooms-desc'](a, b));
    }
    return base.sort(SORTS[filters.sort]);
  }, [units, filters, extraPredicate, scoresById]);

  const groups = useMemo(
    () => groupUnits(filtered, filters.group, filters.sort, bldById),
    [filtered, filters.group, filters.sort, bldById],
  );

  const countsByBldg = useMemo(() => {
    const map: Record<string, number> = {};
    for (const u of filtered) map[u.b] = (map[u.b] ?? 0) + 1;
    return map;
  }, [filtered]);

  const toggleArr = <T,>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const openMobileList = (withFilters: boolean) => {
    setMobileFiltersOpen(withFilters);
    onMobileSheetChange(true);
  };

  const handleSelectUnit = (u: InventoryUnit) => {
    onMobileSheetChange(false);
    onSelectUnit(u);
  };

  const handleSelectBuilding = (bid: string) => {
    onMobileSheetChange(false);
    onSelectBuilding(bid);
  };

  const hasSelection = Boolean(selectedUnit || selectedBuilding);
  const kinds: [UnitKind, string][] = [
    ['regular', t(lang, 'regular')],
    ['garden', t(lang, 'garden')],
    ['penthouse', t(lang, 'penthouse')],
  ];

  return (
    <>
      {/* Mobile-only compact top bar (lets the user see & orbit the 3D site immediately) */}
      <div className="md:hidden fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 z-20 flex flex-col gap-2 pointer-events-none">
        <div className="glass px-3 py-2 flex items-center justify-between gap-2 pointer-events-auto">
          <div className="min-w-0">
            <h1 className="text-xs font-bold tracking-tight truncate">{t(lang, 'appTitle')}</h1>
            <div className="text-[11px] text-slate-400 truncate">
              {filtered.length} {t(lang, 'of')} {units.length} · #{lotteryPosition}/325
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Switch language"
              className="btn !py-1.5 !px-2 min-h-[36px] text-[11px] font-bold"
            >
              {lang === 'he' ? 'EN' : 'עב'}
            </button>
            <button
              type="button"
              onClick={onOpenSurroundings}
              aria-label={t(lang, 'surroundings')}
              title={t(lang, 'surroundings')}
              className="btn !py-1.5 !px-2 min-h-[36px] text-xs"
            >
              🗺
            </button>
            <button
              type="button"
              onClick={() => setShowSiteSun((v) => !v)}
              title="Toggle 3D site sunlight simulator"
              aria-label="Toggle site sunlight"
              className={`btn !py-1.5 !px-2 min-h-[36px] inline-flex items-center justify-center ${
                showSiteSun ? '!bg-amber-400/20 !text-amber-300 !border-amber-400/40' : 'text-amber-300'
              }`}
            >
              {SUN_ICON}
            </button>
            <button
              type="button"
              onClick={onOpenModels}
              className="btn primary !py-1.5 !px-2.5 min-h-[36px] text-xs"
            >
              3D ▸
            </button>
          </div>
        </div>

        {showSiteSun && !mobileSheetOpen && (
          <div className="glass p-2 pointer-events-auto">
            <SunPanel
              compact
              dateISO={snapshot.sunDate}
              hour={snapshot.sunHour}
              rise={snapshot.sunRise}
              set={snapshot.sunSet}
              info={snapshot.sunInfo}
              onDateChange={onSunDate}
              onHourChange={onSunHour}
            />
          </div>
        )}
      </div>

      {/* Mobile-only bottom action dock (hidden while a sheet or details panel is open) */}
      {!mobileSheetOpen && !hasSelection && (
        <nav
          aria-label="Mobile quick actions"
          className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-20"
        >
          <div className="glass p-1.5 grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => openMobileList(false)}
              className="btn primary !py-2.5 !px-1.5 min-h-[42px] text-[11px] truncate"
            >
              {t(lang, 'list')} ({filtered.length})
            </button>
            <button
              type="button"
              onClick={() => openMobileList(true)}
              className={`btn !py-2.5 !px-1.5 min-h-[42px] text-[11px] truncate ${
                activeFilterFlag ? '!border-amber-400/60 !text-amber-200' : ''
              }`}
            >
              {t(lang, 'filters')}
            </button>
            <button
              type="button"
              onClick={onOpenWishlist}
              className={`btn !py-2.5 !px-1.5 min-h-[42px] text-[11px] truncate ${
                wishlistIds.size > 0 ? '!bg-amber-400/20 !text-amber-200 !border-amber-400/40' : ''
              }`}
            >
              ★ ({wishlistIds.size})
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              className={`btn !py-2.5 !px-1.5 min-h-[42px] text-[11px] truncate ${
                compareIds.length > 0 ? '!bg-sky-500/25 !text-sky-200 !border-sky-400/40' : ''
              }`}
            >
              {t(lang, 'compare')} ({compareIds.length})
            </button>
          </div>
        </nav>
      )}

      {/* Mobile backdrop when Explorer bottom sheet is open */}
      {mobileSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-20 bg-slate-950/50 backdrop-blur-[2px]"
          onClick={() => onMobileSheetChange(false)}
        />
      )}

      {/* Main Explorer Panel: persistent left rail on desktop (`md:`), bottom sheet on mobile */}
      <section
        aria-label="Site and Units Explorer"
        className={`glass fixed z-30 md:z-20 flex flex-col overflow-hidden transition-transform duration-200
          inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-h-[84dvh]
          md:inset-x-auto md:top-3 md:left-3 md:bottom-3 md:max-h-none md:w-[392px] md:translate-y-0 md:pointer-events-auto
          ${mobileSheetOpen ? 'translate-y-0 pointer-events-auto' : 'translate-y-[115%] pointer-events-none md:flex'}`}
      >
        {/* Mobile grab handle */}
        <div className="md:hidden flex items-center justify-center pt-2 pb-0.5">
          <div className="w-10 h-1 rounded-full bg-white/25" />
        </div>

        {/* Header */}
        <div className="p-3.5 pb-2.5 border-b border-white/10 shrink-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight truncate">{t(lang, 'appTitle')}</h1>
              <div className="text-[11px] text-slate-400 truncate">
                {t(lang, 'lotterySub')} · #{lotteryPosition}/325 · {availableTargetCount}{' '}
                {lang === 'he' ? 'פנויות' : 'free'}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onToggleLang}
                title="Switch Hebrew / English"
                className="hidden md:inline-flex btn !py-1.5 !px-2 text-[11px] font-bold"
              >
                {lang === 'he' ? 'EN' : 'עב'}
              </button>
              <button
                type="button"
                onClick={onToggleNeighbors}
                title={
                  snapshot.showNeighbors
                    ? 'Hide surrounding Neot Navon neighbor buildings'
                    : 'Show surrounding Neot Navon neighbor buildings'
                }
                aria-label="Toggle surrounding neighbor buildings"
                className={`hidden md:inline-flex items-center justify-center btn !py-1.5 !px-2 text-xs ${
                  snapshot.showNeighbors
                    ? '!bg-emerald-500/20 !text-emerald-200 !border-emerald-400/40'
                    : 'text-slate-400'
                }`}
              >
                🏘
              </button>
              <button
                type="button"
                onClick={() => setShowSiteSun((v) => !v)}
                title="Toggle 3D site sunlight simulator"
                className={`hidden md:inline-flex items-center justify-center btn !py-1.5 !px-2 ${
                  showSiteSun ? '!bg-amber-400/20 !text-amber-300 !border-amber-400/40' : 'text-amber-300'
                }`}
              >
                {SUN_ICON}
              </button>
              <button
                type="button"
                onClick={onOpenModels}
                title="Open the 3D apartment models"
                className="hidden md:inline-flex btn shrink-0 !py-1.5 text-xs"
              >
                {t(lang, 'models3d')} ▸
              </button>
              <button
                type="button"
                aria-label="Close explorer sheet"
                onClick={() => onMobileSheetChange(false)}
                className="md:hidden btn !py-1.5 !px-2.5 text-xs"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Quick Winner Tools Strip: Budget/Queue, Wishlist, Surroundings */}
          <div className="grid grid-cols-3 gap-1.5 mt-2.5">
            <button
              type="button"
              onClick={() => setShowBudget((v) => !v)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer truncate ${
                showBudget
                  ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40'
                  : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
              }`}
            >
              💰 {t(lang, 'budget')}
            </button>
            <button
              type="button"
              onClick={onOpenWishlist}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer truncate ${
                wishlistIds.size > 0
                  ? 'bg-amber-400/20 text-amber-200 border-amber-400/40 hover:bg-amber-400/30'
                  : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
              }`}
            >
              ★ {t(lang, 'wishlist')} ({wishlistIds.size})
            </button>
            <button
              type="button"
              onClick={onOpenSurroundings}
              className="px-2 py-1.5 rounded-lg text-[11px] font-semibold border bg-white/5 text-slate-200 border-white/10 hover:bg-white/10 transition cursor-pointer truncate"
            >
              🗺 {t(lang, 'surroundings')}
            </button>
          </div>

          {/* Collapsible Budget & Queue Panel */}
          {showBudget && (
            <div className="mt-2.5">
              <BudgetPanel
                lang={lang}
                lotteryPosition={lotteryPosition}
                availableTargetCount={availableTargetCount}
                takenCount={takenSet.size}
                finance={finance}
                weights={weights}
                onLotteryPositionChange={onLotteryPositionChange}
                onFinanceChange={onFinanceChange}
                onWeightsChange={onWeightsChange}
              />
            </div>
          )}

          {/* Desktop collapsible Sun slider inside panel */}
          {showSiteSun && (
            <div className="hidden md:block mt-2.5">
              <SunPanel
                compact
                dateISO={snapshot.sunDate}
                hour={snapshot.sunHour}
                rise={snapshot.sunRise}
                set={snapshot.sunSet}
                info={snapshot.sunInfo}
                onDateChange={onSunDate}
                onHourChange={onSunHour}
              />
            </div>
          )}

          {/* Tabs + Compare pill + Mobile filter accordion button */}
          <div className="flex items-center gap-1.5 mt-2.5">
            <div className="flex flex-1 gap-1 bg-white/5 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setTab('units')}
                className={`flex-1 py-1.5 md:py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  tab === 'units' ? 'bg-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t(lang, 'apartments')}
              </button>
              <button
                type="button"
                onClick={() => setTab('buildings')}
                className={`flex-1 py-1.5 md:py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  tab === 'buildings' ? 'bg-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t(lang, 'buildings')}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className={`md:hidden px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                mobileFiltersOpen || activeFilterFlag
                  ? 'bg-amber-400/20 text-amber-200 border-amber-400/40'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
            >
              {mobileFiltersOpen ? t(lang, 'hideFilters') : t(lang, 'filters')}
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                compareIds.length > 0
                  ? 'bg-sky-500/25 text-sky-200 border-sky-400/40 hover:bg-sky-500/35'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
              }`}
            >
              {t(lang, 'compare')} ({compareIds.length})
            </button>
          </div>
        </div>

        {/* Filters */}
        <div
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden md:block'
          } shrink-0 px-3.5 py-2.5 space-y-2 border-b border-white/10 text-xs overflow-y-auto custom-scroll max-h-[40dvh] md:max-h-[36dvh]`}
        >
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">{t(lang, 'rooms')}</span>
            <div className="flex flex-wrap gap-1">
              {roomValues.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, rooms: toggleArr(filters.rooms, r) })}
                  className={`chip ${filters.rooms.includes(r) ? 'on' : ''}`}
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full me-1 align-middle"
                    style={{ background: roomColor(r) }}
                  />
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">{t(lang, 'building')}</span>
            <select
              aria-label="Filter by building"
              value={filters.b}
              onChange={(e) => onFiltersChange({ ...filters, b: e.target.value })}
              className="sel flex-1"
            >
              <option value="">
                {t(lang, 'allBuildings')}
                {availableBuildings.length < buildings.length ? ` (${availableBuildings.length})` : ''}
              </option>
              {availableBuildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {t(lang, 'plot')} {b.plot} ({availableCountByBldg[b.id]})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">{t(lang, 'floor')}</span>
            <select
              aria-label="Minimum floor"
              value={Math.max(filters.fmin, availableFloors[0])}
              onChange={(e) => {
                const v = Number(e.target.value);
                onFiltersChange({ ...filters, fmin: Math.min(v, filters.fmax), fmax: Math.max(v, filters.fmax) });
              }}
              className="sel flex-1"
            >
              {availableFloors.map((f) => (
                <option key={f} value={f}>
                  {localizeFloor(lang, f)}
                </option>
              ))}
            </select>
            <span className="text-slate-500">{t(lang, 'to')}</span>
            <select
              aria-label="Maximum floor"
              value={Math.min(filters.fmax, availableFloors[availableFloors.length - 1])}
              onChange={(e) => {
                const v = Number(e.target.value);
                onFiltersChange({ ...filters, fmin: Math.min(filters.fmin, v), fmax: Math.max(filters.fmin, v) });
              }}
              className="sel flex-1"
            >
              {availableFloors.map((f) => (
                <option key={f} value={f}>
                  {localizeFloor(lang, f)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">{t(lang, 'air')}</span>
            <div className="flex gap-1" dir="ltr">
              {AIR_DIRS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, air: toggleArr(filters.air, d) })}
                  className={`chip ${filters.air.includes(d) ? 'on' : ''}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">{t(lang, 'kind')}</span>
            <div className="flex flex-wrap gap-1">
              {kinds.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, kind: toggleArr(filters.kind, k) })}
                  className={`chip ${filters.kind.includes(k) ? 'on' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="w-14 shrink-0" />
              <input
                type="checkbox"
                checked={filters.target}
                onChange={(e) => onFiltersChange({ ...filters, target: e.target.checked })}
                className="accent-amber-400 w-3.5 h-3.5"
              />
              {t(lang, 'targetOnly')}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="w-14 shrink-0" />
              <input
                type="checkbox"
                checked={fitsBudgetOnly}
                onChange={(e) => onFitsBudgetOnlyChange(e.target.checked)}
                className="accent-emerald-400 w-3.5 h-3.5"
              />
              {t(lang, 'fitsBudgetOnly')}
            </label>
            {takenSet.size > 0 && (
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="w-14 shrink-0" />
                <input
                  type="checkbox"
                  checked={hideTaken}
                  onChange={(e) => onHideTakenChange(e.target.checked)}
                  className="accent-rose-400 w-3.5 h-3.5"
                />
                {t(lang, 'hideTaken')} ({takenSet.size})
              </label>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1 border-t border-white/5">
            <span className="w-14 shrink-0 text-slate-400 pt-1">{t(lang, 'sort')}</span>
            <select
              aria-label="Sort apartments"
              value={filters.sort}
              onChange={(e) => onFiltersChange({ ...filters, sort: e.target.value as SortKey })}
              className="sel flex-1 mt-1"
            >
              <option value="score-desc">
                {lang === 'he' ? 'ציון התאמה אישי · הגבוה ביותר' : 'Personal match score · best first'}
              </option>
              <option value="rooms-desc">
                {lang === 'he' ? 'חדרים · מהגדול לקטן' : 'Rooms · most first'}
              </option>
              <option value="rooms-asc">
                {lang === 'he' ? 'חדרים · מהקטן לגדול' : 'Rooms · fewest first'}
              </option>
              <option value="bldg">
                {lang === 'he' ? 'בניין → קומה → דירה' : 'Building → floor → apt'}
              </option>
              <option value="floor-desc">
                {lang === 'he' ? 'קומה · מהגבוהה לנמוכה' : 'Floor · highest first'}
              </option>
              <option value="floor-asc">
                {lang === 'he' ? 'קומה · מהנמוכה לגבוהה' : 'Floor · lowest first'}
              </option>
              <option value="area-desc">
                {lang === 'he' ? 'שטח דירה · הגדול ביותר' : 'Apartment area · largest'}
              </option>
              <option value="bal-desc">
                {lang === 'he' ? 'מרפסת / גינה · הגדול ביותר' : 'Balcony / garden · largest'}
              </option>
              <option value="price-asc">
                {lang === 'he' ? 'מחיר · מהנמוך לגבוה' : 'Price · lowest'}
              </option>
              <option value="ppm-asc">
                {lang === 'he' ? 'מחיר למ״ר · הנמוך ביותר' : 'Price per m² · lowest'}
              </option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">{t(lang, 'group')}</span>
            <select
              aria-label="Group apartments"
              value={filters.group}
              onChange={(e) => onFiltersChange({ ...filters, group: e.target.value as GroupKey })}
              className="sel flex-1"
            >
              <option value="rooms">{lang === 'he' ? 'לפי חדרים' : 'By rooms'}</option>
              <option value="b">{lang === 'he' ? 'לפי בניין' : 'By building'}</option>
              <option value="bf">{lang === 'he' ? 'לפי בניין וקומה' : 'By building & floor'}</option>
              <option value="floor">{lang === 'he' ? 'לפי קומה' : 'By floor'}</option>
              <option value="type">{lang === 'he' ? 'לפי דגם דירה' : 'By apartment type'}</option>
              <option value="none">{lang === 'he' ? 'ללא קיבוץ' : 'No grouping'}</option>
            </select>
          </div>
        </div>

        {/* Count bar */}
        <div className="flex items-center justify-between px-3.5 py-1.5 text-[11px] text-slate-400 shrink-0">
          <span>
            {filtered.length} {t(lang, 'of')} {units.length} {t(lang, 'apartments').toLowerCase()}
          </span>
          <button
            type="button"
            onClick={onResetFilters}
            className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
          >
            {t(lang, 'resetFilters')}
          </button>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto custom-scroll px-1.5 pb-2">
          {tab === 'buildings' ? (
            (activeFilterFlag ? availableBuildings : buildings).map((b) => {
              const us = units.filter((u) => u.b === b.id);
              const rooms = [...new Set(us.map((u) => u.rooms))].sort((a, c) => a - c).join(' · ');
              const hitCount = countsByBldg[b.id] ?? 0;
              return (
                <div
                  key={b.id}
                  onClick={() => handleSelectBuilding(b.id)}
                  className={`p-2.5 rounded-xl cursor-pointer border mb-1.5 transition ${
                    selectedBuilding === b.id
                      ? 'border-amber-400/70 bg-amber-400/10'
                      : 'border-white/10 hover:bg-white/5'
                  } ${hitCount ? '' : 'opacity-40'}`}
                >
                  <div className="flex justify-between items-baseline">
                    <div className="text-[13px] font-bold">
                      {b.id}{' '}
                      <span className="text-slate-400 font-normal text-[11px]">
                        {t(lang, 'plot')} {b.plot} · {t(lang, 'floor')} {floorShort(b.minFloor)}–{b.maxFloor}
                      </span>
                    </div>
                    <div className="text-[11px]">
                      <b className="text-amber-300">{hitCount}</b>
                      <span className="text-slate-400"> / {us.length}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 mb-1.5">
                    {rooms} {t(lang, 'rooms')}
                  </div>
                  <div className="flex h-[7px] rounded overflow-hidden bg-white/5">
                    {roomValues.map((r) => {
                      const n = us.filter((u) => u.rooms === r).length;
                      return n ? (
                        <div
                          key={r}
                          style={{ width: `${(n / us.length) * 100}%`, background: roomColor(r) }}
                          title={`${n} × ${r} rooms`}
                        />
                      ) : null;
                    })}
                  </div>
                </div>
              );
            })
          ) : filtered.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-10">{t(lang, 'noMatches')}</div>
          ) : (
            groups.map((grp) => (
              <div key={grp.key}>
                {grp.label && (
                  <div className="sticky top-0 z-[1] bg-slate-900/95 text-[11px] font-bold tracking-wide text-slate-300 px-2.5 pt-2.5 pb-1 flex justify-between">
                    {lang === 'he' ? grp.label.replace(/\brooms\b/g, 'חדרים').replace(/^Building /, 'בניין ') : grp.label}
                    <span className="text-slate-500 font-semibold">{grp.units.length}</span>
                  </div>
                )}
                {grp.units.map((u) => {
                  const isSel = selectedUnit?.id === u.id;
                  const isCompared = compareIds.includes(u.id);
                  const isWish = wishlistIds.has(u.id);
                  const isTaken = takenSet.has(u.id);
                  const fin = evaluateUnitFinance(u, finance);
                  const score = scoresById[u.id] ?? 0;
                  const badges = (badgesById[u.id] ?? []).slice(0, 2);

                  return (
                    <div
                      key={u.id}
                      data-unit={u.id}
                      onClick={() => handleSelectUnit(u)}
                      onDoubleClick={() => onOpenUnit(u)}
                      className={`grid grid-cols-[5px_1fr_auto] gap-2.5 items-center px-2.5 py-2 md:py-1.5 rounded-xl cursor-pointer transition ${
                        isSel ? 'bg-amber-400/15 ring-1 ring-amber-400/55' : 'hover:bg-white/5'
                      } ${isTaken ? 'opacity-45' : ''}`}
                    >
                      <div className="self-stretch rounded" style={{ background: roomColor(u.rooms) }} />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold truncate flex items-center gap-1">
                          <span className={isTaken ? 'line-through' : ''}>
                            {u.b} · {t(lang, 'apt')} {u.apt}
                            <span className="text-slate-400 font-normal"> · {localizeFloor(lang, u.floor)}</span>
                          </span>
                          {isTaken && (
                            <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-rose-500/25 text-rose-300">
                              {t(lang, 'takenBadge')}
                            </span>
                          )}
                          {isWish && <span className="text-amber-300 text-[11px]">★</span>}
                          {isCompared && (
                            <span className="text-[9px] font-bold uppercase px-1 py-0.5 rounded bg-sky-500/25 text-sky-300">
                              cmp
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {u.type} · {u.area} {sqmUnit(lang)} + {u.bal} {sqmUnit(lang)}{' '}
                          {localizeOutdoor(lang, u.kind).toLowerCase()}
                          {u.park ? ` · 🅿${u.park}` : ''}
                        </div>
                        {badges.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {badges.map((bg) => (
                              <span
                                key={bg.key}
                                className={`text-[9.5px] px-1.5 py-0.2 rounded border ${BADGE_TONE[bg.tone]}`}
                              >
                                {t(lang, bg.key)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-end">
                        <div className="flex items-center justify-end gap-1">
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-white/10 text-emerald-300">
                            {score}%
                          </span>
                          <span className="text-[12px] font-bold" style={{ color: roomColor(u.rooms) }}>
                            {lang === 'he' ? `${u.rooms} ח׳` : `${u.rooms}r`}
                          </span>
                        </div>
                        <div className={`text-[11px] ${u.price ? 'text-slate-200' : 'text-slate-500'}`}>
                          {u.price ? fmtM(u.price) : t(lang, 'noTargetPrice')}
                        </div>
                        {fin && (
                          <div
                            className={`text-[10px] ${
                              fin.fit === 'fit'
                                ? 'text-emerald-300'
                                : fin.fit === 'tight'
                                  ? 'text-amber-300'
                                  : 'text-rose-300'
                            }`}
                          >
                            ~{fmtILS(fin.monthlyPayment)}/mo
                          </div>
                        )}
                        <div className="mt-0.5 whitespace-nowrap" dir="ltr">
                          {AIR_DIRS.map((d) => (
                            <span key={d} className={`dir ${u.air.includes(d) ? 'on' : ''}`}>
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
