import type { CSSProperties } from 'react';
import { APARTMENTS } from '../data/apartments';
import { floorShort, fmtILS, matchesFilters, roomColor } from '../domain/explorer';
import { evaluateUnitFinance, type FinanceProfile } from '../domain/finance';
import { localizeFloor, localizeOutdoor, sqmUnit, t, type Lang } from '../domain/i18n';
import { compass8Label, computeBalconyBearing } from '../domain/orientation';
import type { SmartBadge, ViewAnalysis } from '../domain/viewAnalysis';
import type { CameraMode } from '../types/apartment';
import type { BuildingDef, CardinalDir, ExplorerFilters, InventoryUnit } from '../types/site';

interface UnitDetailsPanelProps {
  lang: Lang;
  selectedUnit: InventoryUnit | null;
  selectedBuilding: string | null;
  selectedFloor: number | null;
  bldById: Record<string, BuildingDef>;
  units: InventoryUnit[];
  unitsOn: Record<string, InventoryUnit[]>;
  filters: ExplorerFilters;
  finance: FinanceProfile;
  viewsById: Record<string, ViewAnalysis>;
  scoresById: Record<string, number>;
  badgesById: Record<string, SmartBadge[]>;
  compareIds: string[];
  wishlistIds: Set<string>;
  takenSet: Set<string>;
  allowedUnitIds: Set<string> | null;
  onSelectUnit: (unit: InventoryUnit) => void;
  onOpenUnit: (unit: InventoryUnit, mode: CameraMode) => void;
  onOpenFloor: (buildingId: string, floor: number, focusUnitId?: string) => void;
  onStandOnBalcony: (unit: InventoryUnit, bearingDeg: number) => void;
  onClearSelection: () => void;
  onToggleFilterBuilding: (bid: string) => void;
  onToggleCompare: (unitId: string) => void;
  onToggleWishlist: (unitId: string) => void;
  onToggleTaken: (unitId: string) => void;
  mineId: string | null;
  onToggleMine: (unitId: string) => void;
}

const FIT_NOTE: Record<Lang, Record<'exact' | 'building' | 'type', string>> = {
  en: {
    exact: '✓ Model + sales sheet for this building and floor.',
    building: '✓ Oriented for this building (sales sheet of another floor range).',
    type: '≈ Same plan; its orientation in this building is not checked yet — trust the air directions above.',
  },
  he: {
    exact: '✓ מודל ותוכנית מכר תואמים בדיוק לבניין ולקומה זו.',
    building: '✓ מכוון לכיווני האוויר בבניין זה (תוכנית מקומה סמוכה).',
    type: '≈ אותה תוכנית טיפוס; הכיוון בבניין זה טרם אומת — הסתמכו על כיווני האוויר למעלה.',
  },
};

const BADGE_TONE: Record<SmartBadge['tone'], string> = {
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
  sky: 'bg-sky-500/15 text-sky-300 border-sky-400/25',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
  violet: 'bg-violet-500/15 text-violet-300 border-violet-400/25',
};

const AIR_DIRS: CardinalDir[] = ['N', 'E', 'S', 'W'];

export function UnitDetailsPanel({
  lang,
  selectedUnit,
  selectedBuilding,
  selectedFloor,
  bldById,
  units,
  unitsOn,
  filters,
  finance,
  viewsById,
  scoresById,
  badgesById,
  compareIds,
  wishlistIds,
  takenSet,
  allowedUnitIds,
  onSelectUnit,
  onOpenUnit,
  onOpenFloor,
  onStandOnBalcony,
  onClearSelection,
  onToggleFilterBuilding,
  onToggleCompare,
  onToggleWishlist,
  onToggleTaken,
  mineId,
  onToggleMine,
}: UnitDetailsPanelProps) {
  if (!selectedUnit && !selectedBuilding) return null;

  const u = selectedUnit;
  const bear = u?.m && u.fit !== 'type' ? computeBalconyBearing(APARTMENTS, u.m) : null;
  const isCompared = u ? compareIds.includes(u.id) : false;
  const isWish = u ? wishlistIds.has(u.id) : false;
  const isTaken = u ? takenSet.has(u.id) : false;
  const fin = u ? evaluateUnitFinance(u, finance) : null;
  const view = u ? viewsById[u.id] : null;
  const score = u ? (scoresById[u.id] ?? 0) : 0;
  const badges = u ? (badgesById[u.id] ?? []) : [];

  const b = selectedBuilding ? bldById[selectedBuilding] : null;
  const bUnits = b ? units.filter((x) => x.b === b.id) : [];
  const bFloors: number[] = [];
  if (b) {
    for (let f = b.maxFloor; f >= b.minFloor; f--) bFloors.push(f);
  }
  const maxPerFloor = b ? Math.max(1, ...bFloors.map((f) => (unitsOn[`${b.id}|${f}`] ?? []).length)) : 1;
  const bRoomLegend = [...new Set(bUnits.map((x) => x.rooms))].sort((a, c) => a - c);

  return (
    <aside
      aria-label="Selected apartment and building details"
      className="glass fixed z-20 overflow-y-auto custom-scroll p-3.5 space-y-3
        inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-h-[56dvh]
        md:inset-x-auto md:bottom-auto md:top-3 md:right-3 md:w-[350px] md:max-h-[calc(100dvh-1.5rem)]"
    >
      {/* Mobile grab indicator */}
      <div className="md:hidden flex justify-center -mt-1 pb-1">
        <div className="w-10 h-1 rounded-full bg-white/25" />
      </div>

      {u && (
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                <span>
                  {t(lang, 'matchScore')} {score}%
                </span>
                {mineId === u.id && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-300 text-slate-950 me-1">
                    ♛ {t(lang, 'statusMine')}
                  </span>
                )}
                {isTaken && (
                  <span className="px-1.5 py-0.2 rounded bg-rose-500/25 text-rose-300">
                    {t(lang, 'takenBadge')}
                  </span>
                )}
              </div>
              <div className={`text-lg font-bold leading-tight ${isTaken ? 'line-through opacity-70' : ''}`}>
                {u.b} · {t(lang, 'apt')} {u.apt}
              </div>
              <div className="text-xs text-slate-300">
                {localizeFloor(lang, u.floor)} · {t(lang, 'plot')} {bldById[u.b]?.plot} · {u.type}
              </div>
            </div>
            <div className="text-end shrink-0">
              <div
                className="px-2 py-0.5 rounded-lg text-sm font-bold text-slate-900"
                style={{ background: roomColor(u.rooms) }}
              >
                {u.rooms} {t(lang, 'rooms')}
              </div>
              <button
                type="button"
                onClick={onClearSelection}
                className="text-[11px] text-slate-400 hover:text-white mt-1 cursor-pointer"
              >
                ✕ {t(lang, 'close')}
              </button>
            </div>
          </div>

          {/* Smart buyer badges */}
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {badges.map((bg) => (
                <span
                  key={bg.key}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${BADGE_TONE[bg.tone]}`}
                >
                  {t(lang, bg.key)}
                </span>
              ))}
            </div>
          )}

          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs mt-3">
            <dt className="text-slate-400">{t(lang, 'area')}</dt>
            <dd className="font-semibold text-end">
              {u.area} {sqmUnit(lang)}
            </dd>
            <dt className="text-slate-400">{localizeOutdoor(lang, u.kind)}</dt>
            <dd className="font-semibold text-end">
              {u.bal} {sqmUnit(lang)}
            </dd>
            {u.store != null && (
              <>
                <dt className="text-slate-400">{t(lang, 'storage')}</dt>
                <dd className="font-semibold text-end">
                  {u.store} {sqmUnit(lang)}
                </dd>
              </>
            )}
            {u.park != null && (
              <>
                <dt className="text-slate-400">{t(lang, 'parking')}</dt>
                <dd className="font-semibold text-end">
                  🅿 {u.park} {u.park === 1 ? t(lang, 'parkingSpot') : t(lang, 'parkingSpots')}
                </dd>
              </>
            )}
            <dt className="text-slate-400">{t(lang, 'airDirs')}</dt>
            <dd className="font-semibold text-end whitespace-nowrap">
              {u.note && (
                <span className="text-amber-400" title="See note below">
                  ⚠{' '}
                </span>
              )}
              <span dir="ltr" className="inline-block">
                {AIR_DIRS.map((d) => (
                  <span key={d} className={`dir ${u.air.includes(d) ? 'on' : ''}`}>
                    {d}
                  </span>
                ))}
              </span>
            </dd>
            {bear != null && (
              <>
                <dt className="text-slate-400">{t(lang, 'balconyFaces')}</dt>
                <dd className="font-semibold text-end">
                  {compass8Label(bear)}{' '}
                  <span className="text-amber-400" title="Amber arrow in the 3D view">
                    ▲
                  </span>
                </dd>
              </>
            )}
            {view && (
              <>
                <dt className="text-slate-400">{t(lang, 'viewCheck')}</dt>
                <dd className="font-semibold text-end">
                  {view.parkView ? (
                    <span className="text-emerald-300">
                      🌳 {lang === 'he' ? 'חזית פתוחה לפארק' : 'Protected park frontage'}
                    </span>
                  ) : view.openView ? (
                    <span className="text-emerald-300">
                      👁 {t(lang, 'openView')}
                      {view.facingBuildingId && view.clearsFacingRoof
                        ? ` (${t(lang, 'clearsRoof')} ${view.facingBuildingId})`
                        : ''}
                    </span>
                  ) : view.facingBuildingId ? (
                    <span className="text-amber-200">
                      {t(lang, 'facesBldg')} {view.facingBuildingId} ·{' '}
                      <span dir="ltr">
                        {view.facingDistanceM} {lang === 'he' ? 'מ׳' : 'm'}
                      </span>
                    </span>
                  ) : (
                    '—'
                  )}
                </dd>

                {(view.seaView !== 'none' || view.seaBreeze) && (
                  <>
                    <dt className="text-slate-400">{t(lang, 'seaViewRow')}</dt>
                    <dd className="font-semibold text-end">
                      {view.seaView === 'direct' ? (
                        <span className="text-sky-300">
                          🌊 {t(lang, 'seaViewDirect')} ({view.seaViewPct}%)
                        </span>
                      ) : view.seaView === 'partial' ? (
                        <span className="text-sky-200">
                          🌊 {t(lang, 'seaViewPartial')} ({view.seaViewPct}%)
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">{t(lang, 'seaViewBlocked')}</span>
                      )}
                    </dd>
                  </>
                )}

                {view.blockingNeighbor && (
                  <>
                    <dt className="text-slate-400">{t(lang, 'neighborAhead')}</dt>
                    <dd className="font-semibold text-end text-amber-200/90 text-[11px]">
                      {lang === 'he' ? view.blockingNeighbor.labelHe : view.blockingNeighbor.labelEn} ·{' '}
                      <span dir="ltr">
                        {view.blockingNeighbor.distM} {lang === 'he' ? 'מ׳' : 'm'}
                      </span>
                    </dd>
                  </>
                )}

                <dt className="text-slate-400">{t(lang, 'hwy4Dist')}</dt>
                <dd className="font-semibold text-end text-slate-300">
                  🛣️{' '}
                  <span dir="ltr">
                    {view.highway4DistM} {lang === 'he' ? 'מ׳' : 'm'}
                  </span>{' '}
                  <span className="text-[10.5px] text-slate-400 font-normal">
                    (
                    {view.highway4DistM >= 450
                      ? lang === 'he'
                        ? 'שקט מאוד'
                        : 'very quiet'
                      : view.highway4DistM >= 350
                        ? lang === 'he'
                          ? 'שקט'
                          : 'quiet'
                        : lang === 'he'
                          ? 'קרוב יותר לכביש'
                          : 'closer to road'}
                    )
                  </span>
                </dd>
              </>
            )}
            <dt className="text-slate-400">{t(lang, 'price')}</dt>
            <dd className="font-semibold text-end">
              {u.price ? (
                <span dir="ltr">{fmtILS(u.price)}</span>
              ) : (
                <span className="text-slate-400 font-normal">{t(lang, 'noTargetPrice')}</span>
              )}
            </dd>
            {u.ppm != null && (
              <>
                <dt className="text-slate-400">{t(lang, 'perSqm')}</dt>
                <dd className="font-semibold text-end">
                  <span dir="ltr">{fmtILS(u.ppm)}</span>
                </dd>
              </>
            )}
            {fin && (
              <>
                <dt className="text-slate-400">{t(lang, 'estMonthly')}</dt>
                <dd className="font-semibold text-end">
                  <span
                    className={
                      fin.fit === 'fit'
                        ? 'text-emerald-300'
                        : fin.fit === 'tight'
                          ? 'text-amber-300'
                          : 'text-rose-300'
                    }
                  >
                    <span dir="ltr">{fmtILS(fin.monthlyPayment)}</span>
                    {lang === 'he' ? '/חודש' : '/mo'} ·{' '}
                    {fin.fit === 'fit'
                      ? t(lang, 'budgetFit')
                      : fin.fit === 'tight'
                        ? t(lang, 'budgetTight')
                        : t(lang, 'budgetOver')}
                  </span>
                </dd>
              </>
            )}
          </dl>

          {u.note && (
            <div className="mt-2 text-[11px] leading-snug text-amber-200/90 bg-amber-400/10 border border-amber-400/25 rounded-lg px-2 py-1.5">
              ⚠ {u.note}
            </div>
          )}

          <div className="mt-3 space-y-2">
            {/* 1. One clear primary action */}
            {u.m ? (
              <button
                type="button"
                data-testid="open-3d-primary"
                onClick={() => onOpenUnit(u, 'dollhouse')}
                className="btn primary w-full !py-2 font-bold"
              >
                {t(lang, 'open3d')} ▸
              </button>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => onOpenFloor(u.b, u.floor, u.id)}
                  className="btn primary w-full !py-2 font-bold"
                >
                  🏢 {t(lang, 'openFloor3d')}
                </button>
                <div className="text-[11px] text-slate-400 leading-snug">
                  {lang === 'he'
                    ? `אין עדיין מודל תלת־ממד ל-${u.type}: היזם טרם פרסם תוכנית מכר לפנטהאוז זה.`
                    : `No 3D model for ${u.type} yet: the developer has not published a plan sheet for this penthouse.`}
                </div>
              </div>
            )}

            {/* 2. Other ways to look at this apartment */}
            {(view || u.m) && (
              <div role="group" aria-label={t(lang, 'exploreGroup')}>
                <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
                  {t(lang, 'exploreGroup')}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {view && (
                    <button
                      type="button"
                      data-testid="stand-on-balcony-btn"
                      onClick={() => onStandOnBalcony(u, view.effectiveBearing)}
                      className="btn text-[11px] !bg-amber-400/10 !text-amber-100 !border-amber-400/40 hover:!bg-amber-400/20"
                    >
                      🌅 {t(lang, 'standOnBalcony')} · {compass8Label(view.effectiveBearing)}
                    </button>
                  )}
                  {u.m && (
                    <>
                      <button type="button" onClick={() => onOpenUnit(u, 'fps')} className="btn text-[11px]">
                        🚶 {t(lang, 'walkInside')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenFloor(u.b, u.floor, u.id)}
                        className="btn text-[11px]"
                      >
                        🏢 {t(lang, 'openFloor3d')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenUnit(u, 'topdown')}
                        className="btn text-[11px]"
                      >
                        📐 {t(lang, 'planSheet')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 3. Personal decision toggles */}
            <div role="group" aria-label={t(lang, 'decisionGroup')}>
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
                {t(lang, 'decisionGroup')}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  aria-pressed={isWish}
                  onClick={() => onToggleWishlist(u.id)}
                  className={`btn text-[10.5px] leading-tight !px-1.5 ${
                    isWish ? '!bg-amber-400/20 !text-amber-200 !border-amber-400/40' : ''
                  }`}
                >
                  {isWish ? t(lang, 'inWishlist') : t(lang, 'addWishlist')}
                </button>
                <button
                  type="button"
                  aria-pressed={isCompared}
                  onClick={() => onToggleCompare(u.id)}
                  className={`btn text-[10.5px] leading-tight !px-1.5 ${
                    isCompared ? '!bg-sky-500/25 !text-sky-200 !border-sky-400/40' : ''
                  }`}
                >
                  {isCompared ? t(lang, 'inCompare') : t(lang, 'addCompare')}
                </button>
                <button
                  type="button"
                  aria-pressed={isTaken}
                  onClick={() => onToggleTaken(u.id)}
                  className={`btn text-[10.5px] leading-tight !px-1.5 ${
                    isTaken ? '!bg-rose-500/25 !text-rose-200 !border-rose-400/40' : ''
                  }`}
                >
                  {isTaken ? t(lang, 'markedTaken') : t(lang, 'markTaken')}
                </button>
              </div>
              <button
                type="button"
                data-testid="my-pick-btn"
                aria-pressed={mineId === u.id}
                onClick={() => onToggleMine(u.id)}
                className={`btn w-full mt-1.5 text-[11px] ${
                  mineId === u.id ? '!bg-amber-300 !text-slate-950 !border-amber-200 font-bold' : ''
                }`}
              >
                ♛ {mineId === u.id ? t(lang, 'unsetMine') : t(lang, 'setMine')}
              </button>
            </div>

            {u.m && u.fit && (
              <div className="text-[11px] text-slate-400 pt-1 leading-snug">{FIT_NOTE[lang][u.fit]}</div>
            )}
          </div>
        </div>
      )}

      {b && (
        <div className={u ? 'pt-3 border-t border-white/10' : ''}>
          <div className="flex items-baseline justify-between">
            <div className="text-sm font-bold">
              {t(lang, 'building')} {b.id}{' '}
              <span className="text-slate-400 font-normal text-xs">
                {t(lang, 'plot')} {b.plot}
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              <span dir="ltr">
                {
                  bUnits.filter(
                    (x) =>
                      matchesFilters(x, filters) &&
                      !takenSet.has(x.id) &&
                      (allowedUnitIds === null || allowedUnitIds.has(x.id)),
                  ).length
                }{' '}
                / {bUnits.length}
              </span>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 mb-2">
            {lang === 'he'
              ? 'קומות × דירות (מס׳ דירה · חדרים). עמום = מסונן או תפוס.'
              : 'Floors × apartments (apartment no. · rooms). Faded = filtered out or taken.'}
          </div>

          {bFloors.map((f) => {
            const fu = (unitsOn[`${b.id}|${f}`] ?? []).slice().sort((a, c) => a.apt - c.apt);
            return (
              <div key={f} className="stack-row" style={{ '--n': maxPerFloor } as CSSProperties}>
                <div
                  className={`text-[10px] text-end pe-1 self-center ${
                    selectedFloor === f ? 'text-amber-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  {floorShort(f)}
                </div>
                {fu.map((cell) => {
                  const hit =
                    matchesFilters(cell, filters) &&
                    !takenSet.has(cell.id) &&
                    (allowedUnitIds === null || allowedUnitIds.has(cell.id));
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
                      title={
                        lang === 'he'
                          ? `דירה ${cell.apt} · ${cell.type} · ${cell.area} מ״ר · אוויר ${cell.air}`
                          : `Apt ${cell.apt} · ${cell.type} · ${cell.area} m² · air ${cell.air}`
                      }
                      className={`stack-cell ${hit ? '' : 'dim'} ${selectedUnit?.id === cell.id ? 'on' : ''}`}
                    >
                      {cell.apt}
                      <span>{takenSet.has(cell.id) ? '✕' : lang === 'he' ? `${cell.rooms} ח׳` : `${cell.rooms}r`}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}

          <div className="flex flex-wrap gap-x-2.5 gap-y-1 mt-2">
            {bRoomLegend.map((r) => (
              <span key={r} className="text-[10px] text-slate-300 whitespace-nowrap">
                <span className="inline-block w-2 h-2 rounded-sm me-1" style={{ background: roomColor(r) }} />
                {r} {t(lang, 'rooms')}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5 mt-2.5">
            <button
              type="button"
              onClick={() =>
                onOpenFloor(
                  b.id,
                  selectedFloor != null && (unitsOn[`${b.id}|${selectedFloor}`]?.length ?? 0) > 0
                    ? selectedFloor
                    : Math.min(b.maxFloor, Math.max(b.minFloor, 2)),
                  u?.id,
                )
              }
              className="btn flex-1 !py-1.5 !bg-sky-500/20 !text-sky-200 !border-sky-400/40"
            >
              🏢 {t(lang, 'openFloor3d')}
            </button>
            <button type="button" onClick={() => onToggleFilterBuilding(b.id)} className="btn flex-1 !py-1.5">
              {filters.b === b.id ? t(lang, 'allBuildings') : `${t(lang, 'building')} ${b.id}`}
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
