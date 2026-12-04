import { useMemo } from 'react';
import { APARTMENTS } from '../data/apartments';
import { floorName } from '../domain/explorer';
import { compass8Label, computeBalconyBearing, resolveUnitKey } from '../domain/orientation';
import type { InventoryUnit } from '../types/site';

interface ApartmentHeaderProps {
  currentAptKey: string;
  openedUnit: InventoryUnit | null;
  compareCount: number;
  onBackToSite: () => void;
  onSelectType: (typeId: string) => void;
  onSelectVariant: (variantId: string) => void;
  onOpenCompare: () => void;
}

export function ApartmentHeader({
  currentAptKey,
  openedUnit,
  compareCount,
  onBackToSite,
  onSelectType,
  onSelectVariant,
  onOpenCompare,
}: ApartmentHeaderProps) {
  const { baseId, apt, variant, key } = resolveUnitKey(APARTMENTS, currentAptKey);

  const groupedTypes = useMemo(() => {
    const roomsOf = (id: string) =>
      parseFloat((APARTMENTS[id].title.match(/([\d.]+)\s*Rooms/i) ?? [])[1] ?? '0') || 0;
    const ids = Object.keys(APARTMENTS).sort((a, b) => roomsOf(b) - roomsOf(a) || a.localeCompare(b));
    const groups = [...new Set(ids.map(roomsOf))];
    return groups.map((r) => ({
      rooms: r,
      ids: ids.filter((id) => roomsOf(id) === r),
    }));
  }, []);

  if (!apt) return null;

  const balBearing = computeBalconyBearing(APARTMENTS, key);
  const t = { ...apt.transform, ...(variant?.transform ?? {}) };
  const planSuffix =
    variant && balBearing != null
      ? ` · Bldg ${variant.label} · balcony faces ${compass8Label(balBearing)}${t.mirrorX ? ' (mirrored)' : ''}`
      : '';
  const unit = openedUnit && openedUnit.m === key ? openedUnit : null;
  const unitPrefix = unit ? `${unit.b} · Apt ${unit.apt} · ${floorName(unit.floor)} · ` : '';

  return (
    <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-2.5 sm:left-3 z-20 flex flex-col gap-1.5 sm:gap-2 max-w-[calc(100vw-4.25rem)]">
      <div className="flex flex-wrap items-center gap-1 bg-slate-900/85 backdrop-blur-md border border-white/15 p-1 rounded-xl shadow-xl self-start">
        <button
          type="button"
          onClick={onBackToSite}
          title="Back to the site: all buildings and apartments"
          className="shrink-0 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition cursor-pointer"
        >
          ← Site<span className="hidden sm:inline"> &amp; units</span>
        </button>

        <select
          aria-label="Apartment type"
          value={baseId}
          onChange={(e) => onSelectType(e.target.value)}
          className="bg-slate-800 border border-white/15 text-slate-100 text-[11px] sm:text-xs font-semibold rounded-lg px-1.5 sm:px-2 py-1.5 outline-none max-w-[130px] sm:max-w-none"
        >
          {groupedTypes.map((g) => (
            <optgroup key={g.rooms} label={`${g.rooms} rooms`}>
              {g.ids.map((id) => (
                <option key={id} value={id}>
                  {id.replace('T-T3B-D', 'T-T3B (D13/D15)')}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        {apt.variants && variant && (
          <select
            aria-label="Building and floors variant"
            value={variant.id}
            onChange={(e) => onSelectVariant(e.target.value)}
            className="bg-slate-800 border border-white/15 text-slate-200 text-[11px] sm:text-xs rounded-lg px-1.5 sm:px-2 py-1.5 outline-none max-w-[135px] sm:max-w-none"
          >
            {apt.variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        )}

        {compareCount > 0 && (
          <button
            type="button"
            onClick={onOpenCompare}
            className="px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold bg-sky-500/20 text-sky-200 border border-sky-400/30 hover:bg-sky-500/30 transition cursor-pointer"
          >
            Compare ({compareCount})
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 bg-slate-900/80 backdrop-blur-md border border-white/15 text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl shadow-xl">
        <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] shrink-0" />
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-semibold tracking-tight truncate">
            {unit ? `${unit.b} · Apt ${unit.apt} — ${apt.title}` : apt.title}
          </div>
          <div className="hidden sm:block text-[11px] text-slate-300 truncate">
            {unitPrefix}
            {apt.subtitle}
            {planSuffix}
          </div>
        </div>
      </div>
    </div>
  );
}
