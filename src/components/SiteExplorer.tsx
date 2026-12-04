import { useMemo, useState } from 'react';
import {
  floorName,
  floorShort,
  fmtM,
  groupUnits,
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

  const roomValues = useMemo(() => [...new Set(units.map((u) => u.rooms))].sort((a, b) => a - b), [units]);
  const targetCount = useMemo(() => units.filter((u) => u.target).length, [units]);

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

  return (
    <section
      aria-label="Site and Units Explorer"
      className="glass fixed top-3 left-3 bottom-3 z-20 w-[380px] max-w-[calc(100vw-1.5rem)] flex flex-col overflow-hidden"
    >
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
              className={`btn !py-1.5 !px-2 ${showSiteSun ? '!bg-amber-400/20 !text-amber-300 !border-amber-400/40' : ''}`}
            >
              ☀
            </button>
            <button
              type="button"
              onClick={onOpenModels}
              title="Open the 3D apartment models"
              className="btn shrink-0 !py-1.5"
            >
              3D models ▸
            </button>
          </div>
        </div>

        {/* Optional collapsible Sun slider for 3D Site view */}
        {showSiteSun && (
          <div className="mt-2.5">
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

        {/* Tabs + Compare pill */}
        <div className="flex items-center gap-1.5 mt-3">
          <div className="flex flex-1 gap-1 bg-white/5 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setTab('units')}
              className={`flex-1 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                tab === 'units' ? 'bg-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Apartments
            </button>
            <button
              type="button"
              onClick={() => setTab('buildings')}
              className={`flex-1 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                tab === 'buildings' ? 'bg-slate-200 text-slate-900' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Buildings
            </button>
          </div>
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

      {/* Filters */}
      <div className="px-3.5 py-2.5 space-y-2 border-b border-white/10 text-xs">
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
                onClick={() => onSelectBuilding(b.id)}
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
                    onClick={() => onSelectUnit(u)}
                    onDoubleClick={() => onOpenUnit(u)}
                    className={`grid grid-cols-[5px_1fr_auto] gap-2.5 items-center px-2.5 py-1.5 rounded-xl cursor-pointer transition ${
                      isSel
                        ? 'bg-amber-400/15 ring-1 ring-amber-400/55'
                        : 'hover:bg-white/5'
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
  );
}
