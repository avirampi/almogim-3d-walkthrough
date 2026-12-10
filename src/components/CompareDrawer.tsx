import { APARTMENTS } from '../data/apartments';
import { floorName, fmtILS, MAX_COMPARE_UNITS, outdoorLabel, roomColor } from '../domain/explorer';
import { evaluateUnitFinance, type FinanceProfile } from '../domain/finance';
import { compass8Label, computeBalconyBearing } from '../domain/orientation';
import type { ViewAnalysis } from '../domain/viewAnalysis';
import type { CameraMode } from '../types/apartment';
import type { CardinalDir, InventoryUnit } from '../types/site';

interface CompareDrawerProps {
  open: boolean;
  units: InventoryUnit[];
  finance: FinanceProfile;
  viewsById: Record<string, ViewAnalysis>;
  scoresById: Record<string, number>;
  onClose: () => void;
  onRemove: (unitId: string) => void;
  onClearAll: () => void;
  onOpenUnit: (unit: InventoryUnit, mode: CameraMode) => void;
}

const AIR_DIRS: CardinalDir[] = ['N', 'E', 'S', 'W'];

export function CompareDrawer({
  open,
  units,
  finance,
  viewsById,
  scoresById,
  onClose,
  onRemove,
  onClearAll,
  onOpenUnit,
}: CompareDrawerProps) {
  if (!open) return null;

  const maxArea = units.length ? Math.max(...units.map((u) => u.area)) : 0;
  const maxBal = units.length ? Math.max(...units.map((u) => u.bal)) : 0;
  const validPpm = units.map((u) => u.ppm).filter((p): p is number => p != null);
  const minPpm = validPpm.length ? Math.min(...validPpm) : null;

  return (
    <div
      role="dialog"
      aria-label="Compare shortlisted apartments"
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass w-full max-w-4xl max-h-[88dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div>
            <h2 className="text-base font-bold">Apartment Comparison</h2>
            <p className="text-xs text-slate-400">
              Compare up to {MAX_COMPARE_UNITS} shortlisted apartments side by side.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {units.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="btn !py-1.5 text-rose-300 !border-rose-500/30 !bg-rose-500/15 hover:!bg-rose-500/25"
              >
                Clear all
              </button>
            )}
            <button type="button" onClick={onClose} className="btn !py-1.5">
              ✕ Close
            </button>
          </div>
        </div>

        <div className="p-3.5 sm:p-5 overflow-auto custom-scroll">
          {units.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              No apartments shortlisted yet. Select any apartment in the Site Explorer and click{' '}
              <span className="text-slate-200 font-semibold">+ Add to Compare</span>.
            </div>
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-2 pr-3 text-slate-400 font-semibold w-32">Metric</th>
                  {units.map((u) => (
                    <th key={u.id} className="text-left py-2 px-3 min-w-[165px]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-white">
                            {u.b} · Apt {u.apt}
                          </div>
                          <div className="text-[11px] text-slate-400 font-normal">
                            {u.type} · {floorName(u.floor)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(u.id)}
                          title="Remove from compare"
                          className="text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Match score</td>
                  {units.map((u) => (
                    <td key={u.id} className="py-2.5 px-3 font-bold text-emerald-300">
                      {scoresById[u.id] ?? 0}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Rooms</td>
                  {units.map((u) => (
                    <td key={u.id} className="py-2.5 px-3 font-bold" style={{ color: roomColor(u.rooms) }}>
                      {u.rooms} rooms
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Interior area</td>
                  {units.map((u) => (
                    <td
                      key={u.id}
                      className={`py-2.5 px-3 font-semibold ${
                        units.length > 1 && u.area === maxArea ? 'text-emerald-300' : 'text-slate-100'
                      }`}
                    >
                      {u.area} m²
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Outdoor area</td>
                  {units.map((u) => (
                    <td
                      key={u.id}
                      className={`py-2.5 px-3 font-semibold ${
                        units.length > 1 && u.bal === maxBal ? 'text-emerald-300' : 'text-slate-100'
                      }`}
                    >
                      {u.bal} m² <span className="text-slate-400 font-normal">({outdoorLabel(u)})</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Storage</td>
                  {units.map((u) => (
                    <td key={u.id} className="py-2.5 px-3 text-slate-200">
                      {u.store != null ? `${u.store} m²` : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Parking</td>
                  {units.map((u) => (
                    <td key={u.id} className="py-2.5 px-3 text-slate-200">
                      {u.park != null ? `🅿 ${u.park}` : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">View / Facing</td>
                  {units.map((u) => {
                    const v = viewsById[u.id];
                    return (
                      <td key={u.id} className="py-2.5 px-3">
                        {v?.openView ? (
                          <span className="text-emerald-300 font-semibold">👁 Open view</span>
                        ) : v?.facingBuildingId ? (
                          <span className="text-amber-200">
                            {v.facingBuildingId} · {v.facingDistanceM} m
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Air directions</td>
                  {units.map((u) => (
                    <td key={u.id} className="py-2.5 px-3 whitespace-nowrap">
                      {AIR_DIRS.map((d) => (
                        <span key={d} className={`dir ${u.air.includes(d) ? 'on' : ''}`}>
                          {d}
                        </span>
                      ))}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Balcony faces</td>
                  {units.map((u) => {
                    const bear = u.m && u.fit !== 'type' ? computeBalconyBearing(APARTMENTS, u.m) : null;
                    return (
                      <td key={u.id} className="py-2.5 px-3 font-semibold text-amber-300">
                        {bear != null ? (
                          compass8Label(bear)
                        ) : (
                          <span className="text-slate-500">unverified</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Target price</td>
                  {units.map((u) => (
                    <td key={u.id} className="py-2.5 px-3 font-semibold">
                      {u.price ? fmtILS(u.price) : <span className="text-slate-500 font-normal">—</span>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Price / m²</td>
                  {units.map((u) => (
                    <td
                      key={u.id}
                      className={`py-2.5 px-3 font-semibold ${
                        units.length > 1 && minPpm != null && u.ppm === minPpm
                          ? 'text-emerald-300'
                          : 'text-slate-200'
                      }`}
                    >
                      {u.ppm != null ? fmtILS(u.ppm) : <span className="text-slate-500 font-normal">—</span>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 text-slate-400">Est. mortgage</td>
                  {units.map((u) => {
                    const fin = evaluateUnitFinance(u, finance);
                    return (
                      <td
                        key={u.id}
                        className={`py-2.5 px-3 font-semibold ${
                          !fin
                            ? 'text-slate-500 font-normal'
                            : fin.fit === 'fit'
                              ? 'text-emerald-300'
                              : fin.fit === 'tight'
                                ? 'text-amber-300'
                                : 'text-rose-300'
                        }`}
                      >
                        {fin ? `${fmtILS(fin.monthlyPayment)}/mo` : '—'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 pr-3 text-slate-400">Inspect in 3D</td>
                  {units.map((u) => (
                    <td key={u.id} className="py-3 px-3">
                      {u.m ? (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenUnit(u, 'dollhouse');
                            }}
                            className="btn primary !py-1 !px-2.5 text-[11px]"
                          >
                            3D View
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenUnit(u, 'topdown');
                            }}
                            className="btn !py-1 !px-2.5 text-[11px]"
                          >
                            Plan
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500">No model</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
