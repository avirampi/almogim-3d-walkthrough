import type { CSSProperties } from 'react';
import { APARTMENTS } from '../data/apartments';
import {
  floorName,
  floorShort,
  fmtILS,
  matchesFilters,
  outdoorLabel,
  roomColor,
} from '../domain/explorer';
import { compass8Label, computeBalconyBearing } from '../domain/orientation';
import type { CameraMode } from '../types/apartment';
import type { BuildingDef, CardinalDir, ExplorerFilters, InventoryUnit } from '../types/site';

interface UnitDetailsPanelProps {
  selectedUnit: InventoryUnit | null;
  selectedBuilding: string | null;
  selectedFloor: number | null;
  bldById: Record<string, BuildingDef>;
  units: InventoryUnit[];
  unitsOn: Record<string, InventoryUnit[]>;
  filters: ExplorerFilters;
  compareIds: string[];
  onSelectUnit: (unit: InventoryUnit) => void;
  onOpenUnit: (unit: InventoryUnit, mode: CameraMode) => void;
  onClearSelection: () => void;
  onToggleFilterBuilding: (bid: string) => void;
  onToggleCompare: (unitId: string) => void;
}

const FIT_NOTE: Record<'exact' | 'building' | 'type', string> = {
  exact: '✓ Model + sales sheet for this building and floor.',
  building: '✓ Oriented for this building (sales sheet of another floor range).',
  type: '≈ Same plan; its orientation in this building is not checked yet — trust the air directions above.',
};

const AIR_DIRS: CardinalDir[] = ['N', 'E', 'S', 'W'];

export function UnitDetailsPanel({
  selectedUnit,
  selectedBuilding,
  selectedFloor,
  bldById,
  units,
  unitsOn,
  filters,
  compareIds,
  onSelectUnit,
  onOpenUnit,
  onClearSelection,
  onToggleFilterBuilding,
  onToggleCompare,
}: UnitDetailsPanelProps) {
  if (!selectedUnit && !selectedBuilding) return null;

  const u = selectedUnit;
  const bear = u?.m && u.fit !== 'type' ? computeBalconyBearing(APARTMENTS, u.m) : null;
  const isCompared = u ? compareIds.includes(u.id) : false;

  const b = selectedBuilding ? bldById[selectedBuilding] : null;
  const bUnits = b ? units.filter((x) => x.b === b.id) : [];
  const bFloors: number[] = [];
  if (b) {
    for (let f = b.maxFloor; f >= b.minFloor; f--) bFloors.push(f);
  }
  const maxPerFloor = b
    ? Math.max(1, ...bFloors.map((f) => (unitsOn[`${b.id}|${f}`] ?? []).length))
    : 1;
  const bRoomLegend = [...new Set(bUnits.map((x) => x.rooms))].sort((a, c) => a - c);

  return (
    <aside
      aria-label="Selected apartment and building details"
      className="glass fixed z-20 overflow-y-auto custom-scroll p-3.5 space-y-3
        inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-h-[68dvh]
        md:inset-x-auto md:bottom-auto md:top-3 md:right-3 md:w-[340px] md:max-h-[calc(100dvh-1.5rem)]"
    >
      {/* Mobile grab indicator */}
      <div className="md:hidden flex justify-center -mt-1 pb-1">
        <div className="w-10 h-1 rounded-full bg-white/25" />
      </div>
      {u && (
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Selected apartment
              </div>
              <div className="text-lg font-bold leading-tight">
                {u.b} · Apt {u.apt}
              </div>
              <div className="text-xs text-slate-300">
                {floorName(u.floor)} · plot {bldById[u.b]?.plot} · {u.type}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div
                className="px-2 py-0.5 rounded-lg text-sm font-bold text-slate-900"
                style={{ background: roomColor(u.rooms) }}
              >
                {u.rooms} rooms
              </div>
              <button
                type="button"
                onClick={onClearSelection}
                className="text-[11px] text-slate-400 hover:text-white mt-1 cursor-pointer"
              >
                ✕ clear
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs mt-3">
            <dt className="text-slate-400">Apartment</dt>
            <dd className="font-semibold text-right">{u.area} m²</dd>
            <dt className="text-slate-400">{outdoorLabel(u)}</dt>
            <dd className="font-semibold text-right">{u.bal} m²</dd>
            {u.store != null && (
              <>
                <dt className="text-slate-400">Storage</dt>
                <dd className="font-semibold text-right">{u.store} m²</dd>
              </>
            )}
            <dt className="text-slate-400">Air directions</dt>
            <dd className="font-semibold text-right whitespace-nowrap">
              {u.note && (
                <span className="text-amber-400" title="See note below">
                  ⚠{' '}
                </span>
              )}
              {AIR_DIRS.map((d) => (
                <span key={d} className={`dir ${u.air.includes(d) ? 'on' : ''}`}>
                  {d}
                </span>
              ))}
            </dd>
            {bear != null && (
              <>
                <dt className="text-slate-400">Balcony faces</dt>
                <dd className="font-semibold text-right">
                  {compass8Label(bear)}{' '}
                  <span className="text-amber-400" title="Amber arrow in the 3D view">
                    ▲
                  </span>
                </dd>
              </>
            )}
            <dt className="text-slate-400">Price</dt>
            <dd className="font-semibold text-right">
              {u.price ? (
                fmtILS(u.price)
              ) : (
                <span className="text-slate-400 font-normal">not sold at target price</span>
              )}
            </dd>
            {u.ppm != null && (
              <>
                <dt className="text-slate-400">Per m²</dt>
                <dd className="font-semibold text-right">{fmtILS(u.ppm)}</dd>
              </>
            )}
          </dl>

          {u.note && (
            <div className="mt-2 text-[11px] leading-snug text-amber-200/90 bg-amber-400/10 border border-amber-400/25 rounded-lg px-2 py-1.5">
              ⚠ {u.note}
            </div>
          )}

          <div className="mt-3 space-y-1.5">
            {u.m ? (
              <>
                <button
                  type="button"
                  onClick={() => onOpenUnit(u, 'dollhouse')}
                  className="btn primary w-full"
                >
                  Open 3D apartment
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={() => onOpenUnit(u, 'topdown')} className="btn">
                    Plan + sales sheet
                  </button>
                  <button type="button" onClick={() => onOpenUnit(u, 'fps')} className="btn">
                    Walk inside
                  </button>
                </div>
              </>
            ) : (
              <div className="text-[11px] text-slate-400 leading-snug">
                No 3D model for {u.type} yet: the developer has not published a plan sheet for this penthouse.
              </div>
            )}

            <button
              type="button"
              onClick={() => onToggleCompare(u.id)}
              className={`btn w-full ${
                isCompared ? '!bg-sky-500/25 !text-sky-200 !border-sky-400/40' : ''
              }`}
            >
              {isCompared ? '✓ Shortlisted in Compare' : '+ Add to Compare'}
            </button>

            {u.m && u.fit && (
              <div className="text-[11px] text-slate-400 pt-1 leading-snug">{FIT_NOTE[u.fit]}</div>
            )}
          </div>
        </div>
      )}

      {b && (
        <div className={u ? 'pt-3 border-t border-white/10' : ''}>
          <div className="flex items-baseline justify-between">
            <div className="text-sm font-bold">
              Building {b.id} <span className="text-slate-400 font-normal text-xs">plot {b.plot}</span>
            </div>
            <div className="text-[11px] text-slate-400">
              {bUnits.filter((x) => matchesFilters(x, filters)).length} / {bUnits.length} match
            </div>
          </div>
          <div className="text-[11px] text-slate-400 mb-2">
            Floors × apartments (apartment no. · rooms). Faded = filtered out.
          </div>

          {bFloors.map((f) => {
            const fu = (unitsOn[`${b.id}|${f}`] ?? []).slice().sort((a, c) => a.apt - c.apt);
            return (
              <div
                key={f}
                className="stack-row"
                style={{ '--n': maxPerFloor } as CSSProperties}
              >
                <div
                  className={`text-[10px] text-right pr-1 self-center ${
                    selectedFloor === f ? 'text-amber-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  {floorShort(f)}
                </div>
                {fu.map((cell) => {
                  const hit = matchesFilters(cell, filters);
                  return (
                    <button
                      key={cell.id}
                      type="button"
                      onClick={() => onSelectUnit(cell)}
                      style={
                        {
                          '--c': roomColor(cell.rooms),
                          background: roomColor(cell.rooms),
                        } as CSSProperties
                      }
                      title={`Apt ${cell.apt} · ${cell.type} · ${cell.area} m² · air ${cell.air}`}
                      className={`stack-cell ${hit ? '' : 'dim'} ${selectedUnit?.id === cell.id ? 'on' : ''}`}
                    >
                      {cell.apt}
                      <span>{cell.rooms}r</span>
                    </button>
                  );
                })}
              </div>
            );
          })}

          <div className="flex flex-wrap gap-x-2.5 gap-y-1 mt-2">
            {bRoomLegend.map((r) => (
              <span key={r} className="text-[10px] text-slate-300 whitespace-nowrap">
                <span
                  className="inline-block w-2 h-2 rounded-sm mr-1"
                  style={{ background: roomColor(r) }}
                />
                {r} rooms
              </span>
            ))}
          </div>

          <div className="flex gap-1.5 mt-2.5">
            <button
              type="button"
              onClick={() => onToggleFilterBuilding(b.id)}
              className="btn flex-1 !py-1.5"
            >
              {filters.b === b.id ? 'List all buildings' : `List only ${b.id}`}
            </button>
            {!u && (
              <button type="button" onClick={onClearSelection} className="btn !py-1.5" title="Close">
                ✕
              </button>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
