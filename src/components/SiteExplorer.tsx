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
  matchesUnitSearch,
  roomColor,
  SORTS,
} from '../domain/explorer';
import { AccountButton } from './AccountButton';
import { evaluateUnitFinance, type FinanceProfile } from '../domain/finance';
import { localizeFloor, localizeOutdoor, sqmUnit, t, type Lang } from '../domain/i18n';
import type { SheetImportMeta } from '../domain/spreadsheetImport';
import type { PreferenceWeights, SmartBadge, ViewAnalysis } from '../domain/viewAnalysis';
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
  seaViewOnly: boolean;
  parkViewOnly: boolean;
  searchQuery: string;
  takenSet: Set<string>;
  sheetImport: SheetImportMeta | null;
  wishlistIds: Set<string>;
  viewsById: Record<string, ViewAnalysis>;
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
  onSeaViewOnlyChange: (v: boolean) => void;
  onParkViewOnlyChange: (v: boolean) => void;
  onSearchQueryChange: (q: string) => void;
  onLotteryPositionChange: (pos: number) => void;
  onFinanceChange: (next: FinanceProfile) => void;
  onWeightsChange: (next: PreferenceWeights) => void;
  onResetFilters: () => void;
  onClearAvailability: () => void;
  onSelectUnit: (unit: InventoryUnit) => void;
  onOpenUnit: (unit: InventoryUnit) => void;
  onSelectBuilding: (bid: string) => void;
  onOpenModels: () => void;
  onOpenCompare: () => void;
  onOpenWishlist: () => void;
  onOpenSurroundings: () => void;
  onOpenUploadSheet: () => void;
  /** Opens the full-page apartments list. */
  onOpenList: () => void;
  onToggleTaken: (unitId: string) => void;
  mineId: string | null;
  onSunDate: (iso: string) => void;
  onSunHour: (h: number) => void;
}

const SUN_ICON = (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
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

const TOOL_TONE = {
  emerald: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45 hover:bg-emerald-500/30',
  sky: 'bg-sky-500/25 text-sky-200 border-sky-400/45',
  amber: 'bg-amber-400/20 text-amber-200 border-amber-400/45 hover:bg-amber-400/30',
  slate: 'bg-white/10 text-slate-100 border-white/20',
} as const;

export function SiteExplorer({
  lang,
  onToggleLang,
  units,
  buildings,
  bldById,
  filters,
  hideTaken,
  fitsBudgetOnly,
  seaViewOnly,
  parkViewOnly,
  searchQuery,
  takenSet,
  sheetImport,
  wishlistIds,
  viewsById,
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
  onSeaViewOnlyChange,
  onParkViewOnlyChange,
  onSearchQueryChange,
  onLotteryPositionChange,
  onFinanceChange,
  onWeightsChange,
  onResetFilters,
  onClearAvailability,
  onSelectUnit,
  onOpenUnit,
  onSelectBuilding,
  onOpenModels,
  onOpenCompare,
  onOpenWishlist,
  onOpenSurroundings,
  onOpenUploadSheet,
  onOpenList,
  onToggleTaken,
  mineId,
  onSunDate,
  onSunHour,
}: SiteExplorerProps) {
  const [tab, setTab] = useState<'units' | 'buildings'>('units');
  const [showMobileSun, setShowMobileSun] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const he = lang === 'he';
  const roomValues = useMemo(() => [...new Set(units.map((u) => u.rooms))].sort((a, b) => a - b), [units]);
  const availableCount = units.length - takenSet.size;
  const targetUnits = useMemo(() => units.filter((u) => u.target), [units]);
  const availableTargetCount = useMemo(
    () => targetUnits.filter((u) => !takenSet.has(u.id)).length,
    [targetUnits, takenSet],
  );

  // Count how many detailed drawer filters are currently active (for the Filters pill badge)
  const detailedFilterCount = useMemo(() => {
    let n = 0;
    if (filters.rooms.length > 0) n++;
    if (filters.b) n++;
    if (filters.fmin > -1 || filters.fmax < 17) n++;
    if (filters.air.length > 0) n++;
    if (filters.kind.length > 0) n++;
    return n;
  }, [filters]);

  const activeFilterFlag =
    isFiltered(filters) ||
    hideTaken ||
    fitsBudgetOnly ||
    seaViewOnly ||
    parkViewOnly ||
    searchQuery.trim().length > 0;

  const extraPredicate = useCallback(
    (u: InventoryUnit) => {
      if (hideTaken && takenSet.has(u.id)) return false;
      if (fitsBudgetOnly) {
        const fin = evaluateUnitFinance(u, finance);
        if (!fin || fin.fit === 'over') return false;
      }
      if (seaViewOnly) {
        const v = viewsById[u.id];
        if (!v || v.seaView === 'none') return false;
      }
      if (parkViewOnly) {
        const v = viewsById[u.id];
        if (!v || !v.parkView) return false;
      }
      if (searchQuery.trim() && !matchesUnitSearch(u, searchQuery)) return false;
      return true;
    },
    [hideTaken, takenSet, fitsBudgetOnly, finance, seaViewOnly, parkViewOnly, viewsById, searchQuery],
  );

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

  useEffect(() => {
    if (filters.b && !(availableCountByBldg[filters.b] > 0)) {
      onFiltersChange({ ...filters, b: '' });
    }
  }, [filters, availableCountByBldg, onFiltersChange]);

  const filtered = useMemo(() => {
    const base = units.filter((u) => matchesFilters(u, filters) && extraPredicate(u));
    if (filters.sort === 'score-desc') {
      return base.sort(
        (a, b) => (scoresById[b.id] ?? 0) - (scoresById[a.id] ?? 0) || SORTS['rooms-desc'](a, b),
      );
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
    setFiltersOpen(withFilters);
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
      {/* Mobile-only compact top bar */}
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
              {he ? 'EN' : 'עב'}
            </button>
            <AccountButton lang={lang} />
            <button
              type="button"
              onClick={onOpenUploadSheet}
              aria-label={t(lang, 'uploadSheet')}
              title={t(lang, 'uploadSheet')}
              className={`btn !py-1.5 !px-2 min-h-[36px] text-xs ${
                takenSet.size > 0 ? '!bg-emerald-500/20 !text-emerald-200 !border-emerald-400/40' : ''
              }`}
            >
              📊
            </button>
            <button
              type="button"
              onClick={() => setShowMobileSun((v) => !v)}
              title={t(lang, 'sunlight')}
              aria-label={he ? 'סימולטור שמש' : 'Toggle site sunlight'}
              className={`btn !py-1.5 !px-2 min-h-[36px] inline-flex items-center justify-center ${
                showMobileSun ? '!bg-amber-400/20 !text-amber-300 !border-amber-400/40' : 'text-amber-300'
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

        {showMobileSun && !mobileSheetOpen && (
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

      {/* Mobile-only bottom action dock */}
      {!mobileSheetOpen && !hasSelection && (
        <nav
          aria-label="Mobile quick actions"
          className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-20"
        >
          <div className="glass p-1.5 grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={onOpenList}
              data-testid="mobile-open-list"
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

      {/* Mobile backdrop */}
      {mobileSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-20 bg-slate-950/50 backdrop-blur-[2px]"
          onClick={() => onMobileSheetChange(false)}
        />
      )}

      {/* Main Explorer Panel */}
      <section
        aria-label="Site and Units Explorer"
        className={`glass fixed z-30 md:z-20 flex flex-col overflow-hidden transition-transform duration-200
          inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-h-[85dvh]
          md:inset-x-auto md:top-3 md:left-3 md:bottom-3 md:max-h-none md:w-[392px] md:translate-y-0 md:pointer-events-auto
          ${mobileSheetOpen ? 'translate-y-0 pointer-events-auto' : 'translate-y-[115%] pointer-events-none md:flex'}`}
      >
        {/* Mobile grab handle */}
        <div className="md:hidden flex items-center justify-center pt-2 pb-0.5">
          <div className="w-10 h-1 rounded-full bg-white/25" />
        </div>

        {/* Clean, Spacious Header */}
        <div className="px-3.5 pt-3 pb-2.5 border-b border-white/10 shrink-0 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-[15px] font-bold tracking-tight truncate text-slate-50">
                {t(lang, 'appTitle')}
              </h1>
              <div className="text-[11px] text-slate-400 mt-0.5">{t(lang, 'lotterySub')}</div>
              <div className="flex flex-wrap items-center gap-1 mt-1 text-[10.5px] font-semibold whitespace-nowrap">
                <span
                  className="px-1.5 py-0.5 rounded-md bg-amber-400/15 text-amber-200 border border-amber-400/30"
                  title={he ? 'המיקום שלך בתור ההגרלה' : 'Your position in the lottery queue'}
                >
                  {he ? 'התור שלך' : 'Your queue'} #{lotteryPosition}/325
                </span>
                <span
                  className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-200 border border-emerald-400/30"
                  title={he ? 'דירות פנויות במחיר מטרה' : 'Apartments still free at target price'}
                >
                  {availableTargetCount} {he ? 'פנויות' : 'free'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleLang}
                title="Switch Hebrew / English"
                aria-label="Switch Hebrew / English"
                className="hidden md:inline-flex btn !py-1.5 !px-2.5 text-[11px] font-bold"
              >
                {he ? 'EN' : 'עב'}
              </button>
              <AccountButton lang={lang} className="hidden md:block" />
              <button
                type="button"
                onClick={onOpenModels}
                title={he ? 'פתיחת הדירה הנבחרת בתלת־ממד' : 'Open the selected apartment in 3D'}
                className="hidden md:inline-flex btn primary shrink-0 !py-1.5 !px-2.5 text-xs"
              >
                {t(lang, 'models3d')} ▸
              </button>
              <button
                type="button"
                aria-label={he ? 'סגירת הרשימה' : 'Close explorer sheet'}
                onClick={() => onMobileSheetChange(false)}
                className="md:hidden btn !py-1.5 !px-2.5 text-xs"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Instant Search Bar */}
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-2.5 flex items-center text-slate-400 text-xs"
            >
              🔍
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              aria-label={t(lang, 'searchPlaceholder')}
              data-testid="unit-search-input"
              className="w-full rounded-xl bg-slate-900/75 border border-white/12 ps-8 pe-7 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                aria-label={he ? 'ניקוי חיפוש' : 'Clear search'}
                className="absolute inset-y-0 end-2 flex items-center text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Personal tools: icon over a full, never-truncated label */}
          <div role="group" aria-label={t(lang, 'toolsGroup')} className="grid grid-cols-4 gap-1.5">
            {(
              [
                {
                  key: 'upload',
                  icon: '📊',
                  label: t(lang, 'uploadSheet'),
                  aria: t(lang, 'uploadSheet'),
                  title: he
                    ? 'העלאת קובץ דירות זמינות / שנבחרו'
                    : 'Upload a sheet of available or taken apartments',
                  onClick: onOpenUploadSheet,
                  active: Boolean(sheetImport || takenSet.size > 0),
                  tone: 'emerald',
                  testId: 'upload-sheet-btn',
                  badge: null,
                },
                {
                  key: 'budget',
                  icon: '💰',
                  label: t(lang, 'budget'),
                  aria: t(lang, 'budget'),
                  title: he ? 'תקציב, משכנתא ומיקום בתור' : 'Budget, mortgage and lottery queue',
                  onClick: () => setShowBudget((v) => !v),
                  active: showBudget,
                  tone: 'sky',
                  testId: 'budget-btn',
                  badge: null,
                  expanded: showBudget,
                },
                {
                  key: 'wishlist',
                  icon: '★',
                  label: t(lang, 'wishlist'),
                  aria: `${t(lang, 'wishlist')} (${wishlistIds.size})`,
                  title: he ? 'רשימת העדיפויות שלך ליום הבחירה' : 'Your ranked wishlist for choosing day',
                  onClick: onOpenWishlist,
                  active: wishlistIds.size > 0,
                  tone: 'amber',
                  testId: 'wishlist-btn',
                  badge: wishlistIds.size || null,
                },
                {
                  key: 'surroundings',
                  icon: '🗺',
                  label: t(lang, 'surroundings'),
                  aria: t(lang, 'surroundings'),
                  title: he ? 'סביבה, נוף ושכונות סמוכות' : 'Surroundings, views and nearby neighbourhoods',
                  onClick: onOpenSurroundings,
                  active: false,
                  tone: 'slate',
                  testId: 'surroundings-btn',
                  badge: null,
                },
              ] as const
            ).map((tool) => (
              <button
                key={tool.key}
                type="button"
                data-testid={tool.testId}
                onClick={tool.onClick}
                aria-label={tool.aria}
                aria-expanded={'expanded' in tool ? tool.expanded : undefined}
                title={tool.title}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 rounded-xl border transition cursor-pointer min-h-[46px] ${
                  tool.active
                    ? TOOL_TONE[tool.tone]
                    : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                }`}
              >
                <span aria-hidden="true" className="text-[15px] leading-none">
                  {tool.icon}
                </span>
                <span className="text-[10.5px] font-semibold leading-tight text-center">{tool.label}</span>
                {tool.badge != null && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center justify-center"
                  >
                    {tool.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Active Uploaded Availability Banner */}
          {(sheetImport || (takenSet.size > 0 && hideTaken)) && (
            <div
              data-testid="active-sheet-banner"
              className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]"
            >
              <div className="min-w-0 truncate text-emerald-100 font-medium">
                ✅{' '}
                {hideTaken
                  ? he
                    ? `מציג ${availableCount} זמינות`
                    : `Showing ${availableCount} available`
                  : he
                    ? `${availableCount} זמינות · ${takenSet.size} תפוסות`
                    : `${availableCount} available · ${takenSet.size} taken`}
                {sheetImport && <span className="text-emerald-300/75 ms-1">· {sheetImport.fileName}</span>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onHideTakenChange(!hideTaken)}
                  className="text-[10.5px] font-bold text-emerald-200 hover:underline cursor-pointer"
                >
                  {hideTaken ? (he ? 'הצג הכל' : 'Show all') : he ? 'זמינות בלבד' : 'Avail only'}
                </button>
                <button
                  type="button"
                  onClick={onClearAvailability}
                  title={he ? 'נקה רשימה מיובאת' : 'Clear availability list'}
                  aria-label={he ? 'נקה רשימה מיובאת' : 'Clear availability list'}
                  className="text-[10.5px] text-rose-300 hover:text-rose-200 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Budget & Queue Panel */}
          {showBudget && (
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
          )}

          {/* Primary Navigation Tabs + Compare */}
          <div className="flex items-center gap-1.5">
            <div className="flex flex-1 gap-1 bg-white/5 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setTab('units')}
                className={`flex-1 py-1.5 md:py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tab === 'units'
                    ? 'bg-slate-100 text-slate-900 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t(lang, 'apartments')}
              </button>
              <button
                type="button"
                onClick={() => setTab('buildings')}
                className={`flex-1 py-1.5 md:py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tab === 'buildings'
                    ? 'bg-slate-100 text-slate-900 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t(lang, 'buildings')}
              </button>
            </div>
            <button
              type="button"
              data-testid="open-full-list"
              onClick={onOpenList}
              title={
                he
                  ? 'פתיחת רשימת הדירות המלאה לבחירה ולסימון'
                  : 'Open the full apartments list to mark and choose'
              }
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer bg-amber-400/15 text-amber-100 border-amber-400/45 hover:bg-amber-400/25"
            >
              ☰ {t(lang, 'openFullList')}
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                compareIds.length > 0
                  ? 'bg-sky-500/25 text-sky-200 border-sky-400/45 hover:bg-sky-500/35'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
              }`}
            >
              {t(lang, 'compare')} ({compareIds.length})
            </button>
          </div>
        </div>

        {/* Smart 1-Click Quick-Filter Chips + Collapsible Advanced Filters Trigger */}
        <div className="px-3.5 py-2 border-b border-white/10 shrink-0 space-y-2 bg-slate-950/20">
          {/* Quick smart filter pills */}
          <div className="flex flex-wrap gap-1">
            {
              <button
                type="button"
                data-testid="chip-available-only"
                onClick={() => onHideTakenChange(!hideTaken)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                  hideTaken
                    ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/60'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                ✅ {t(lang, 'availableOnly')} ({availableCount})
              </button>
            }
            <button
              type="button"
              data-testid="chip-sea-view"
              onClick={() => onSeaViewOnlyChange(!seaViewOnly)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                seaViewOnly
                  ? 'bg-sky-500/25 text-sky-100 border-sky-400/60'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              🌊 {t(lang, 'seaViewOnly')}
            </button>
            <button
              type="button"
              data-testid="chip-park-view"
              onClick={() => onParkViewOnlyChange(!parkViewOnly)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                parkViewOnly
                  ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/60'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              🌳 {t(lang, 'parkViewOnly')}
            </button>
            <button
              type="button"
              data-testid="chip-fits-budget"
              onClick={() => onFitsBudgetOnlyChange(!fitsBudgetOnly)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                fitsBudgetOnly
                  ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/60'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              💰 {t(lang, 'fitsBudgetChip')}
            </button>
            <button
              type="button"
              data-testid="chip-target-only"
              onClick={() => onFiltersChange({ ...filters, target: !filters.target })}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                filters.target
                  ? 'bg-amber-400/25 text-amber-100 border-amber-400/60'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              🏷 {t(lang, 'targetChip')}
            </button>
          </div>

          {/* Collapsible Advanced Filters Trigger + Inline Sort */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="toggle-filters-btn"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                filtersOpen || detailedFilterCount > 0
                  ? 'bg-amber-400/20 text-amber-100 border-amber-400/50'
                  : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
              }`}
            >
              <span aria-hidden="true">⚙</span>
              <span>{t(lang, 'filters')}</span>
              {detailedFilterCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold">
                  {detailedFilterCount}
                </span>
              )}
              <span className="text-[10px] opacity-75">{filtersOpen ? '▴' : '▾'}</span>
            </button>

            <select
              aria-label="Sort apartments"
              value={filters.sort}
              onChange={(e) => onFiltersChange({ ...filters, sort: e.target.value as SortKey })}
              className="sel flex-1 min-w-0 !py-1.5 text-[11.5px]"
            >
              <option value="score-desc">{he ? 'מיון: ציון התאמה אישי' : 'Sort: Best match score'}</option>
              <option value="rooms-desc">
                {he ? 'מיון: חדרים (מהגדול לקטן)' : 'Sort: Rooms (most first)'}
              </option>
              <option value="rooms-asc">
                {he ? 'מיון: חדרים (מהקטן לגדול)' : 'Sort: Rooms (fewest first)'}
              </option>
              <option value="bldg">{he ? 'מיון: בניין → קומה → דירה' : 'Sort: Building → floor'}</option>
              <option value="floor-desc">{he ? 'מיון: קומה (מהגבוהה)' : 'Sort: Floor (highest)'}</option>
              <option value="floor-asc">{he ? 'מיון: קומה (מהנמוכה)' : 'Sort: Floor (lowest)'}</option>
              <option value="area-desc">{he ? 'מיון: שטח דירה (הגדול)' : 'Sort: Area (largest)'}</option>
              <option value="bal-desc">{he ? 'מיון: מרפסת / גינה' : 'Sort: Balcony / garden'}</option>
              <option value="price-asc">{he ? 'מיון: מחיר (מהנמוך)' : 'Sort: Price (lowest)'}</option>
              <option value="price-desc">{he ? 'מיון: מחיר (מהגבוה)' : 'Sort: Price (highest)'}</option>
              <option value="ppm-asc">{he ? 'מיון: מחיר למ״ר (הנמוך)' : 'Sort: Price / m² (lowest)'}</option>
            </select>
          </div>
        </div>

        {/* Expandable Detailed Filters Drawer (Hidden by default so 6–8 apartment cards fit immediately!) */}
        {filtersOpen && (
          <div
            data-testid="advanced-filters-drawer"
            className="shrink-0 px-3.5 py-2.5 space-y-2 border-b border-white/10 text-xs overflow-y-auto custom-scroll max-h-[38dvh] bg-slate-900/50"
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
                  onFiltersChange({
                    ...filters,
                    fmin: Math.min(v, filters.fmax),
                    fmax: Math.max(v, filters.fmax),
                  });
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
                  onFiltersChange({
                    ...filters,
                    fmin: Math.min(filters.fmin, v),
                    fmax: Math.max(filters.fmin, v),
                  });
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

            <div className="flex items-center gap-2 pt-1 border-t border-white/5">
              <span className="w-14 shrink-0 text-slate-400">{t(lang, 'group')}</span>
              <select
                aria-label="Group apartments"
                value={filters.group}
                onChange={(e) => onFiltersChange({ ...filters, group: e.target.value as GroupKey })}
                className="sel flex-1"
              >
                <option value="rooms">{he ? 'לפי חדרים' : 'By rooms'}</option>
                <option value="b">{he ? 'לפי בניין' : 'By building'}</option>
                <option value="bf">{he ? 'לפי בניין וקומה' : 'By building & floor'}</option>
                <option value="floor">{he ? 'לפי קומה' : 'By floor'}</option>
                <option value="type">{he ? 'לפי דגם דירה' : 'By apartment type'}</option>
                <option value="none">{he ? 'ללא קיבוץ' : 'No grouping'}</option>
              </select>
            </div>
          </div>
        )}

        {/* Results Count Bar */}
        <div className="flex items-center justify-between px-3.5 py-1.5 text-[11px] text-slate-400 shrink-0 border-b border-white/5">
          <span>
            <strong className="text-slate-200">{filtered.length}</strong> {t(lang, 'of')} {units.length}{' '}
            {t(lang, 'apartments').toLowerCase()}
          </span>
          {activeFilterFlag && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-amber-300 hover:text-amber-200 underline-offset-2 hover:underline cursor-pointer font-medium"
            >
              {t(lang, 'resetFilters')}
            </button>
          )}
        </div>

        {/* Scrollable Apartment / Building List (Now ~2.5× taller & effortless to browse!) */}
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
            <div className="text-center text-xs text-slate-400 py-10 space-y-2">
              <div>{t(lang, 'noMatches')}</div>
              {activeFilterFlag && (
                <button type="button" onClick={onResetFilters} className="btn !py-1 !px-3 text-xs">
                  {t(lang, 'resetFilters')}
                </button>
              )}
            </div>
          ) : (
            groups.map((grp) => (
              <div key={grp.key}>
                {grp.label && (
                  <div className="sticky top-0 z-[1] bg-slate-900/95 text-[11px] font-bold tracking-wide text-slate-300 px-2.5 pt-2.5 pb-1 flex justify-between">
                    {he
                      ? grp.label.replace(/\brooms\b/g, 'חדרים').replace(/^Building /, 'בניין ')
                      : grp.label}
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
                            <span className="text-slate-400 font-normal">
                              {' '}
                              · {localizeFloor(lang, u.floor)}
                            </span>
                          </span>
                          {isTaken && (
                            <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-rose-500/25 text-rose-300">
                              {t(lang, 'takenBadge')}
                            </span>
                          )}
                          {mineId === u.id && (
                            <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-amber-300 text-slate-950">
                              ♛ {t(lang, 'statusMine')}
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
                            {he ? `${u.rooms} ח׳` : `${u.rooms}r`}
                          </span>
                        </div>
                        <div className={`text-[11px] ${u.price ? 'text-slate-200' : 'text-slate-500'}`}>
                          {u.price ? fmtM(u.price) : <span title={t(lang, 'noTargetPrice')}>—</span>}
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
                            <span dir="ltr">~{fmtILS(fin.monthlyPayment)}</span>
                            {he ? '/חודש' : '/mo'}
                          </div>
                        )}
                        <button
                          type="button"
                          data-testid="row-taken-toggle"
                          aria-pressed={isTaken}
                          title={isTaken ? t(lang, 'markAvailable') : t(lang, 'markTaken')}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleTaken(u.id);
                          }}
                          onDoubleClick={(e) => e.stopPropagation()}
                          className={`mt-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded border cursor-pointer ${
                            isTaken
                              ? 'bg-rose-500/25 text-rose-200 border-rose-400/40'
                              : 'bg-white/5 text-slate-300 border-white/10 hover:bg-rose-500/15 hover:text-rose-200'
                          }`}
                        >
                          {isTaken ? `↺ ${t(lang, 'markAvailable')}` : `✕ ${t(lang, 'statusTaken')}`}
                        </button>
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
