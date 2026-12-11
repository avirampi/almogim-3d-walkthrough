import type { ApartmentDef, ResolvedUnit } from '../types/apartment';
import type { BuildingDef } from '../types/site';

export const COMPASS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

/** Resolve a unit key (`TYPE` or `TYPE@variantId`) against the apartment registry. */
export function resolveUnitKey(
  apartments: Record<string, ApartmentDef>,
  key: string,
): ResolvedUnit {
  const [baseId, varId] = key.split('@');
  const apt = apartments[baseId];
  const variant = apt?.variants?.find((v) => v.id === varId) ?? apt?.variants?.[0] ?? null;
  return {
    baseId,
    apt,
    variant,
    key: variant ? `${baseId}@${variant.id}` : baseId,
  };
}

/** True compass bearing the balcony faces (degrees clockwise from true North [0, 360)). */
export function computeBalconyBearing(
  apartments: Record<string, ApartmentDef>,
  key: string,
): number | null {
  const { apt, variant } = resolveUnitKey(apartments, key);
  if (!apt) return null;
  const t = { ...apt.transform, ...(variant?.transform ?? {}) };
  const balPlan = t.mirrorX ? 360 - apt.balconyDir : apt.balconyDir;
  return (((balPlan - (t.northDeg ?? 0)) % 360) + 360) % 360;
}

export function compass8Label(bearingDeg: number): string {
  return COMPASS8[Math.round(bearingDeg / 45) % 8];
}

/** Distance from a building's label point to its outermost facade along (dx, dy) in site metres (x E, y N). */
export function facadeDistance(b: BuildingDef, dx: number, dy: number): number {
  const [cx, cy] = b.label;
  let tMax = 0;
  for (let i = 0; i < b.poly.length; i++) {
    const [x1, y1] = b.poly[i];
    const [x2, y2] = b.poly[(i + 1) % b.poly.length];
    const ex = x2 - x1;
    const ey = y2 - y1;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((x1 - cx) * ey - (y1 - cy) * ex) / den;
    const s = ((x1 - cx) * dy - (y1 - cy) * dx) / den;
    if (t > 0 && s >= 0 && s <= 1) tMax = Math.max(tMax, t);
  }
  return tMax;
}
