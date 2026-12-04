import { useMemo, useState } from 'react';
import {
  floorName,
  floorShort,
  fmtM,
  groupUnits,
  isFiltered,
  matchesFilters,
  outdoorLabel,
  roomColor,
  SORTS,
} from '../domain/explorer';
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
import { SunPanel } from './SunPanel';

interface SiteExplorerProps {
  units: InventoryUnit[];
  buildings: BuildingDef[];
  bldById: Record<string, BuildingDef>;
  filters: ExplorerFilters;
  selectedUnit: InventoryUnit | null;
  selectedBuilding: string | null;
  compareIds: string[];
  snapshot: EngineSnapshot;
  mobileSheetOpen: boolean;
  onMobileSheetChange: (open: boolean) => void;
  onFiltersChange: (next: ExplorerFilters) => void;
  onResetFilters: () => void;
  onSelectUnit: (unit: InventoryUnit) => void;
  onOpenUnit: (unit: InventoryUnit) => void;
  onSelectBuilding: (bid: string) => void;
  onOpenModels: () => void;
  onOpenCompare: () => void;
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

const AIR_DIRS: CardinalDir[] = ['N', 'E', 'S', 'W'];
const KINDS: [UnitKind, string][] = [
  ['regular', 'Regular'],
  ['garden', 'Garden'],
  ['penthouse', 'Penthouse'],
];
const FLOORS = Array.from({ length: 19 }, (_, i) => i - 1);

export function SiteExplorer({
  units,
  buildings,
  bldById,
  filters,
  selectedUnit,
  selectedBuilding,
  compareIds,
  snapshot,
  mobileSheetOpen,
  onMobileSheetChange,
  onFiltersChange,
  onResetFilters,
  onSelectUnit,
  onOpenUnit,
  onSelectBuilding,
  onOpenModels,
  onOpenCompare,
  onSunDate,
  onSunHour,
}: SiteExplorerProps) {
  const [tab, setTab] = useState<'units' | 'buildings'>('units');
  const [showSiteSun, setShowSiteSun] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const roomValues = useMemo(() => [...new Set(units.map((u) => u.rooms))].sort((a, b) => a - b), [units]);
  const targetCount = useMemo(() => units.filter((u) => u.target).length, [units]);
  const activeFilterFlag = isFiltered(filters);

  const filtered = useMemo(
    () => units.filter((u) => matchesFilters(u, filters)).sort(SORTS[filters.sort]),
    [units, filters],
  );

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

  return (
    <>
      {/* Mobile-only compact top bar (lets the user see & orbit the 3D site immediately) */}
      <div className="md:hidden fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 z-20 flex flex-col gap-2 pointer-events-none">
        <div className="glass px-3 py-2 flex items-center justify-between gap-2 pointer-events-auto">
          <div className="min-w-0">
            <h1 className="text-xs font-bold tracking-tight truncate">Shmurat Almogim · Haifa</h1>
            <div className="text-[11px] text-slate-400 truncate">
              {filtered.length} of {units.length} apartments · {buildings.length} buildings
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowSiteSun((v) => !v)}
              title="Toggle 3D site sunlight simulator"
              aria-label="Toggle site sunlight"
              className={`btn !py-1.5 !px-2.5 min-h-[36px] inline-flex items-center justify-center ${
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
          <div className="glass p-1.5 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => openMobileList(false)}
              className="btn primary !py-2.5 min-h-[42px] text-xs truncate"
            >
              List ({filtered.length})
            </button>
            <button
              type="button"
              onClick={() => openMobileList(true)}
              className={`btn !py-2.5 min-h-[42px] text-xs relative ${
                activeFilterFlag ? '!border-amber-400/60 !text-amber-200' : ''
              }`}
            >
              Filters
              {activeFilterFlag && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 ml-1.5 align-middle" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              className={`btn !py-2.5 min-h-[42px] text-xs ${
                compareIds.length > 0 ? '!bg-sky-500/25 !text-sky-200 !border-sky-400/40' : ''
              }`}
            >
              Compare ({compareIds.length})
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
          md:inset-x-auto md:top-3 md:left-3 md:bottom-3 md:max-h-none md:w-[380px] md:translate-y-0 md:pointer-events-auto
          ${mobileSheetOpen ? 'translate-y-0 pointer-events-auto' : 'translate-y-[115%] pointer-events-none md:flex'}`}
      >
        {/* Mobile grab handle */}
        <div className="md:hidden flex items-center justify-center pt-2 pb-0.5">
          <div className="w-10 h-1 rounded-full bg-white/25" />
        </div>

        {/* Header */}
        <div className="p-3.5 pb-2.5 border-b border-white/10">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="text-sm font-bold tracking-tight">Shmurat Almogim · Haifa</h1>
              <div className="text-[11px] text-slate-400">
                {units.length} apartments · {buildings.length} buildings · {targetCount} at target price
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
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
                className="hidden md:inline-flex btn shrink-0 !py-1.5"
              >
                3D models ▸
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
          <div className="flex items-center gap-1.5 mt-3">
            <div className="flex flex-1 gap-1 bg-white/5 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setTab('units')}
                className={`flex-1 py-1.5 md:py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  tab === 'units' ? 'bg-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Apartments
              </button>
              <button
                type="button"
                onClick={() => setTab('buildings')}
                className={`flex-1 py-1.5 md:py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  tab === 'buildings' ? 'bg-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Buildings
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
              {mobileFiltersOpen ? 'Hide filters' : 'Filters'}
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
              Compare ({compareIds.length})
            </button>
          </div>
        </div>

        {/* Filters (always visible on desktop; collapsible on mobile so list stays easy to scroll) */}
        <div
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden md:block'
          } shrink-0 px-3.5 py-2.5 space-y-2 border-b border-white/10 text-xs overflow-y-auto custom-scroll max-h-[42dvh] md:max-h-none`}
        >
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">Rooms</span>
            <div className="flex flex-wrap gap-1">
              {roomValues.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, rooms: toggleArr(filters.rooms, r) })}
                  className={`chip ${filters.rooms.includes(r) ? 'on' : ''}`}
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full mr-1 align-middle"
                    style={{ background: roomColor(r) }}
                  />
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">Building</span>
            <select
              aria-label="Filter by building"
              value={filters.b}
              onChange={(e) => onFiltersChange({ ...filters, b: e.target.value })}
              className="sel flex-1"
            >
              <option value="">All buildings</option>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · plot {b.plot}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">Floor</span>
            <select
              aria-label="Minimum floor"
              value={filters.fmin}
              onChange={(e) => {
                const v = Number(e.target.value);
                onFiltersChange({ ...filters, fmin: Math.min(v, filters.fmax), fmax: Math.max(v, filters.fmax) });
              }}
              className="sel flex-1"
            >
              {FLOORS.map((f) => (
                <option key={f} value={f}>
                  {floorName(f)}
                </option>
              ))}
            </select>
            <span className="text-slate-500">to</span>
            <select
              aria-label="Maximum floor"
              value={filters.fmax}
              onChange={(e) => {
                const v = Number(e.target.value);
                onFiltersChange({ ...filters, fmin: Math.min(filters.fmin, v), fmax: Math.max(filters.fmin, v) });
              }}
              className="sel flex-1"
            >
              {FLOORS.map((f) => (
                <option key={f} value={f}>
                  {floorName(f)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400" title="Show apartments open to ALL selected directions">
              Air
            </span>
            <div className="flex gap-1">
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
            <span className="w-14 shrink-0 text-slate-400">Kind</span>
            <div className="flex flex-wrap gap-1">
              {KINDS.map(([k, label]) => (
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

          <label className="flex items-center gap-2 cursor-pointer">
            <span className="w-14 shrink-0" />
            <input
              type="checkbox"
              checked={filters.target}
              onChange={(e) => onFiltersChange({ ...filters, target: e.target.checked })}
              className="accent-amber-400 w-3.5 h-3.5"
            />
            Target price only <span className="text-slate-500">(מחיר מטרה)</span>
          </label>

          <div className="flex items-center gap-2 pt-1 border-t border-white/5">
            <span className="w-14 shrink-0 text-slate-400 pt-1">Sort</span>
            <select
              aria-label="Sort apartments"
              value={filters.sort}
              onChange={(e) => onFiltersChange({ ...filters, sort: e.target.value as SortKey })}
              className="sel flex-1 mt-1"
            >
              <option value="rooms-desc">Rooms · most first</option>
              <option value="rooms-asc">Rooms · fewest first</option>
              <option value="bldg">Building → floor → apt</option>
              <option value="floor-desc">Floor · highest first</option>
              <option value="floor-asc">Floor · lowest first</option>
              <option value="area-desc">Apartment area · largest</option>
              <option value="bal-desc">Balcony / garden · largest</option>
              <option value="price-asc">Price · lowest</option>
              <option value="ppm-asc">Price per m² · lowest</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-slate-400">Group</span>
            <select
              aria-label="Group apartments"
              value={filters.group}
              onChange={(e) => onFiltersChange({ ...filters, group: e.target.value as GroupKey })}
              className="sel flex-1"
            >
              <option value="rooms">By rooms</option>
              <option value="b">By building</option>
              <option value="bf">By building &amp; floor</option>
              <option value="floor">By floor</option>
              <option value="type">By apartment type</option>
              <option value="none">No grouping</option>
            </select>
          </div>
        </div>

        {/* Count bar */}
        <div className="flex items-center justify-between px-3.5 py-1.5 text-[11px] text-slate-400">
          <span>
            {filtered.length} of {units.length} apartments
          </span>
          <button
            type="button"
            onClick={onResetFilters}
            className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto custom-scroll px-1.5 pb-2">
          {tab === 'buildings' ? (
            buildings.map((b) => {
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
                        plot {b.plot} · floors {floorShort(b.minFloor)}–{b.maxFloor}
                      </span>
                    </div>
                    <div className="text-[11px]">
                      <b className="text-amber-300">{hitCount}</b>
                      <span className="text-slate-400"> / {us.length}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 mb-1.5">{rooms} rooms</div>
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
            <div className="text-center text-xs text-slate-400 py-10">No apartment matches these filters.</div>
          ) : (
            groups.map((grp) => (
              <div key={grp.key}>
                {grp.label && (
                  <div className="sticky top-0 z-[1] bg-slate-900/95 text-[11px] font-bold tracking-wide text-slate-300 px-2.5 pt-2.5 pb-1 flex justify-between">
                    {grp.label}
                    <span className="text-slate-500 font-semibold">{grp.units.length}</span>
                  </div>
                )}
                {grp.units.map((u) => {
                  const isSel = selectedUnit?.id === u.id;
                  const isCompared = compareIds.includes(u.id);
                  return (
                    <div
                      key={u.id}
                      data-unit={u.id}
                      onClick={() => handleSelectUnit(u)}
                      onDoubleClick={() => onOpenUnit(u)}
                      className={`grid grid-cols-[5px_1fr_auto] gap-2.5 items-center px-2.5 py-2 md:py-1.5 rounded-xl cursor-pointer transition ${
                        isSel ? 'bg-amber-400/15 ring-1 ring-amber-400/55' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="self-stretch rounded" style={{ background: roomColor(u.rooms) }} />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold truncate flex items-center gap-1.5">
                          <span>
                            {u.b} · Apt {u.apt}
                            <span className="text-slate-400 font-normal"> · {floorName(u.floor)}</span>
                          </span>
                          {isCompared && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-sky-500/25 text-sky-300">
                              cmp
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {u.type} · {u.area} m² + {u.bal} m² {outdoorLabel(u).toLowerCase()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[12px] font-bold" style={{ color: roomColor(u.rooms) }}>
                          {u.rooms} rooms
                        </div>
                        <div className={`text-[11px] ${u.price ? 'text-slate-200' : 'text-slate-500'}`}>
                          {u.price ? fmtM(u.price) : 'no target price'}
                        </div>
                        <div className="mt-0.5 whitespace-nowrap">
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
