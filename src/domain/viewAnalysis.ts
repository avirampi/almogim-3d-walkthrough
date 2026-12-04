import type { ApartmentDef } from '../types/apartment';
import type { BuildingDef, InventoryUnit } from '../types/site';
import { computeBalconyBearing, facadeDistance } from './orientation';
import { evaluateUnitFinance, type FinanceProfile } from './finance';
import type { I18nKey } from './i18n';

export interface ViewAnalysis {
  balconyBearing: number | null;
  facingBuildingId: string | null;
  facingDistanceM: number | null;
  facingMaxFloor: number | null;
  /** True if no building within 120m along balcony sightline, OR unit floor is strictly above facing roof. */
  clearsFacingRoof: boolean;
  openView: boolean;
  seaBreeze: boolean;
  morningSun: boolean;
  southSun: boolean;
}

export interface PreferenceWeights {
  budget: number; // 1..5
  view: number;   // 1..5
  sun: number;    // 1..5
  size: number;   // 1..5
}

export const DEFAULT_WEIGHTS: PreferenceWeights = {
  budget: 4,
  view: 4,
  sun: 4,
  size: 3,
};

export interface SmartBadge {
  key: I18nKey;
  tone: 'emerald' | 'sky' | 'amber' | 'violet';
}

function rayIntersectPoly(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  poly: [number, number][],
): number | null {
  let best: number | null = null;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    const ex = x2 - x1;
    const ey = y2 - y1;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((x1 - ox) * ey - (y1 - oy) * ex) / den;
    const s = ((x1 - ox) * dy - (y1 - oy) * dx) / den;
    if (t > 0.5 && s >= 0 && s <= 1) {
      if (best === null || t < best) best = t;
    }
  }
  return best;
}

/**
 * Casts a 3-ray fan (±18°) outward from a unit's balcony facade across the 15-building site
 * to determine whether another building blocks the view, its exact distance in metres, and
 * whether the unit's floor clears the facing building's roof.
 */
export function analyzeUnitView(
  u: InventoryUnit,
  apartments: Record<string, ApartmentDef>,
  buildings: BuildingDef[],
  bldById: Record<string, BuildingDef>,
): ViewAnalysis {
  const bear = u.m && u.fit !== 'type' ? computeBalconyBearing(apartments, u.m) : null;
  const seaBreeze = bear != null ? Math.abs(((bear - 270 + 540) % 360) - 180) <= 50 : u.air.includes('W');
  const morningSun = bear != null ? Math.abs(((bear - 90 + 540) % 360) - 180) <= 50 : u.air.includes('E');
  const southSun = bear != null ? Math.abs(((bear - 180 + 540) % 360) - 180) <= 50 : u.air.includes('S');

  const own = bldById[u.b];
  if (bear == null || !own) {
    return {
      balconyBearing: bear,
      facingBuildingId: null,
      facingDistanceM: null,
      facingMaxFloor: null,
      clearsFacingRoof: false,
      openView: false,
      seaBreeze,
      morningSun,
      southSun,
    };
  }

  const rad = (bear * Math.PI) / 180;
  const dx0 = Math.sin(rad);
  const dy0 = Math.cos(rad);
  const fd = facadeDistance(own, dx0, dy0);
  const ox = own.label[0] + dx0 * (fd + 0.5);
  const oy = own.label[1] + dy0 * (fd + 0.5);

  let nearest: { b: BuildingDef; dist: number } | null = null;
  for (const deltaDeg of [-16, 0, 16]) {
    const r = ((bear + deltaDeg) * Math.PI) / 180;
    const dx = Math.sin(r);
    const dy = Math.cos(r);
    for (const other of buildings) {
      if (other.id === own.id) continue;
      const hit = rayIntersectPoly(ox, oy, dx, dy, other.poly);
      if (hit != null && hit <= 115) {
        if (!nearest || hit < nearest.dist) nearest = { b: other, dist: hit };
      }
    }
  }

  const clearsFacingRoof = !nearest || u.floor > nearest.b.maxFloor;
  const openView = clearsFacingRoof || (nearest != null && nearest.dist >= 55);

  return {
    balconyBearing: bear,
    facingBuildingId: nearest ? nearest.b.id : null,
    facingDistanceM: nearest ? Math.round(nearest.dist) : null,
    facingMaxFloor: nearest ? nearest.b.maxFloor : null,
    clearsFacingRoof,
    openView,
    seaBreeze,
    morningSun,
    southSun,
  };
}

/** Auto-generates scannable buyer badges for quick decision-making. */
export function computeUnitBadges(
  u: InventoryUnit,
  view: ViewAnalysis,
  p25TargetPpm: number,
): SmartBadge[] {
  const badges: SmartBadge[] = [];
  if (view.openView) badges.push({ key: 'badgeOpenView', tone: 'emerald' });
  if (view.seaBreeze) badges.push({ key: 'badgeSeaBreeze', tone: 'sky' });
  else if (view.morningSun) badges.push({ key: 'badgeMorningSun', tone: 'amber' });
  else if (view.southSun) badges.push({ key: 'badgeSouthSun', tone: 'amber' });

  if (u.ppm != null && u.ppm <= p25TargetPpm) {
    badges.push({ key: 'badgeBestPpm', tone: 'emerald' });
  }
  if (u.kind === 'garden') badges.push({ key: 'badgeGarden', tone: 'emerald' });
  else if (u.bal >= 30) badges.push({ key: 'badgeBigBalcony', tone: 'violet' });

  if ((u.store ?? 0) >= 7.5) badges.push({ key: 'badgeBigStorage', tone: 'sky' });

  return badges.slice(0, 4);
}

/**
 * Computes a transparent 0–100 Personal Match Score for ranking apartments according to
 * the buyer's preference weights (budget, view, sun, size).
 */
export function computeMatchScore(
  u: InventoryUnit,
  view: ViewAnalysis,
  finance: FinanceProfile,
  weights: PreferenceWeights,
  minPpm: number,
  maxPpm: number,
): number {
  const wSum = Math.max(1, weights.budget + weights.view + weights.sun + weights.size);

  // 1. Budget score (0..100)
  const fin = evaluateUnitFinance(u, finance);
  let budgetScore = 45;
  if (fin && u.ppm != null) {
    const ppmNorm = maxPpm > minPpm ? 1 - (u.ppm - minPpm) / (maxPpm - minPpm) : 0.5;
    const fitBonus = fin.fit === 'fit' ? 40 : fin.fit === 'tight' ? 20 : 0;
    budgetScore = Math.max(0, Math.min(100, Math.round(fitBonus + ppmNorm * 60)));
  }

  // 2. View & breeze score (0..100)
  let viewScore = 30;
  if (view.openView) viewScore += 35;
  else if (view.facingDistanceM != null) viewScore += Math.min(25, Math.round(view.facingDistanceM * 0.45));
  if (view.seaBreeze) viewScore += 20;
  viewScore += Math.min(15, Math.max(0, u.floor) * 2);
  viewScore = Math.min(100, viewScore);

  // 3. Sun & air score (0..100)
  let sunScore = Math.min(45, u.air.length * 15);
  if (view.southSun) sunScore += 30;
  if (view.seaBreeze || view.morningSun) sunScore += 20;
  if (view.openView) sunScore += 10;
  sunScore = Math.min(100, sunScore);

  // 4. Size, outdoor & storage score (0..100)
  const areaPart = Math.min(50, Math.round(((u.area - 75) / 85) * 50));
  const balPart = Math.min(25, Math.round((u.bal / 45) * 25));
  const storePart = u.store ? Math.min(15, Math.round((u.store / 9) * 15)) : 5;
  const parkPart = u.park === 2 ? 10 : u.park === 1 ? 5 : 5;
  const sizeScore = Math.max(10, Math.min(100, areaPart + balPart + storePart + parkPart));

  return Math.round(
    (budgetScore * weights.budget +
      viewScore * weights.view +
      sunScore * weights.sun +
      sizeScore * weights.size) /
      wSum,
  );
}
