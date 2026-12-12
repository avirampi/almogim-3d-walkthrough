import type { ApartmentDef } from '../types/apartment';
import type { BuildingDef, CardinalDir, InventoryUnit } from '../types/site';
import { baseFloor, FLOOR_H } from './explorer';
import { evaluateUnitFinance, type FinanceProfile } from './finance';
import type { I18nKey } from './i18n';
import { CONTEXT_BLOCKS, NEOT_NAVON_MASSING, PLAN_FACILITY_BUILDINGS, rayIntersectPolygon } from './neotNavon';
import { computeBalconyBearing, facadeDistance } from './orientation';

export type SeaViewLevel = 'direct' | 'partial' | 'none';

export interface BlockingNeighborInfo {
  id: string;
  labelEn: string;
  labelHe: string;
  developerEn: string;
  distM: number;
  floors: number;
}

/** A neighbouring building that can block a sightline: a schematic context block or a placed Neot Navon building. */
interface NeighborObstacle {
  id: string;
  labelEn: string;
  labelHe: string;
  developerEn: string;
  floors: number;
  topY: number;
  hit: (ox: number, oy: number, dx: number, dy: number) => number | null;
}

const NEIGHBOR_OBSTACLES: NeighborObstacle[] = [
  ...CONTEXT_BLOCKS.map((nb) => ({
    id: nb.id,
    labelEn: nb.labelEn,
    labelHe: nb.labelHe,
    developerEn: nb.developerEn,
    floors: nb.floors,
    topY: nb.floors * FLOOR_H,
    hit: (ox: number, oy: number, dx: number, dy: number) =>
      rayIntersectAABB(
        ox,
        oy,
        dx,
        dy,
        nb.cx - nb.w / 2,
        nb.cx + nb.w / 2,
        nb.cy - nb.d / 2,
        nb.cy + nb.d / 2,
      ),
  })),
  ...NEOT_NAVON_MASSING.map((m) => ({
    id: m.key,
    labelEn: m.labelEn,
    labelHe: m.labelHe,
    developerEn: m.developerEn,
    floors: m.storeys,
    topY: m.heightM,
    hit: (ox: number, oy: number, dx: number, dy: number) => rayIntersectPolygon(ox, oy, dx, dy, m.poly),
  })),
  // Public, commercial and employment buildings on the plan's facility plots (open courts have no height)
  ...PLAN_FACILITY_BUILDINGS.filter((b) => b.storeys > 0).map((b) => ({
    id: b.key,
    labelEn: b.labelEn,
    labelHe: b.labelHe,
    developerEn: 'Haifa Municipality (zoning plan 304-0086512)',
    floors: b.storeys,
    topY: b.heightM,
    hit: (ox: number, oy: number, dx: number, dy: number) => rayIntersectPolygon(ox, oy, dx, dy, b.poly),
  })),
];

export interface ViewAnalysis {
  balconyBearing: number | null;
  /** Bearing actually used for balcony sightlines (exact blueprint bearing, or fallback from air directions). */
  effectiveBearing: number;
  facingBuildingId: string | null;
  facingDistanceM: number | null;
  facingMaxFloor: number | null;
  /** Nearest future Neot Navon neighbor building/tower blocking the balcony sightline (if taller than unit eye level). */
  blockingNeighbor: BlockingNeighborInfo | null;
  /** True if no Shmurat Almogim building within 115 m blocks the balcony, OR unit floor is strictly above facing roof. */
  clearsFacingRoof: boolean;
  /** True if neither an internal building nor a close neighbor tower (< 180 m) blocks the balcony sightline. */
  openView: boolean;
  /** Real 3D line-of-sight sea visibility to the Mediterranean shoreline (wx = -1258 m). */
  seaView: SeaViewLevel;
  /** Percentage (0..100) of westward balcony sightline rays reaching the Mediterranean Sea unobstructed. */
  seaViewPct: number;
  /** True if balcony directly overlooks the SW Neighborhood Park or central N-S Green Promenade with open frontage. */
  parkView: boolean;
  /** Distance in metres from the unit's balcony facade to Highway 4 (wx = -560 m) for acoustic awareness. */
  highway4DistM: number;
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

const SEA_SHORELINE_X = -1258;
const HIGHWAY_4_X = -560;

/** Compute a reasonable outward bearing (0=N, 90=E, 180=S, 270=W) from air directions string (e.g. 'ESW') when blueprint bearing is absent. */
export function fallbackBearingFromAir(air: string): number {
  const vec: Record<CardinalDir, [number, number]> = {
    N: [0, 1],
    E: [1, 0],
    S: [0, -1],
    W: [-1, 0],
  };
  let sx = 0;
  let sy = 0;
  for (const ch of air) {
    if (ch === 'N' || ch === 'E' || ch === 'S' || ch === 'W') {
      sx += vec[ch][0];
      sy += vec[ch][1];
    }
  }
  if (Math.hypot(sx, sy) < 0.01) {
    // 4-exposure penthouses (NESW) favor West (sea view) by default
    return 270;
  }
  return ((Math.atan2(sx, sy) * 180) / Math.PI + 360) % 360;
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

/** Fast 2D slab ray intersection against an axis-aligned neighbor context building footprint. */
function rayIntersectAABB(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
): number | null {
  let tMin = 0.5;
  let tMax = Infinity;

  if (Math.abs(dx) < 1e-9) {
    if (ox < minX || ox > maxX) return null;
  } else {
    const inv = 1 / dx;
    let t1 = (minX - ox) * inv;
    let t2 = (maxX - ox) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-9) {
    if (oy < minY || oy > maxY) return null;
  } else {
    const inv = 1 / dy;
    let t1 = (minY - oy) * inv;
    let t2 = (maxY - oy) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  return tMin > 0.5 ? tMin : null;
}

/**
 * Casts 3D line-of-sight rays outward from a unit's exact balcony elevation across BOTH the
 * 15 Shmurat Almogim buildings AND all 1:1 Neot Navon + coastal buildings up to the Mediterranean
 * shoreline (wx = -1140 m) to compute:
 *   - Nearest internal building & roof clearance
 *   - Nearest blocking future Neot Navon neighbor tower
 *   - Real 3D Mediterranean Sea visibility (`direct` / `partial` / `none` + percentage)
 *   - Direct protected Park / Green Promenade frontage
 *   - Highway 4 acoustic distance in metres
 */
export function analyzeUnitView(
  u: InventoryUnit,
  apartments: Record<string, ApartmentDef>,
  buildings: BuildingDef[],
  bldById: Record<string, BuildingDef>,
): ViewAnalysis {
  const bear = u.m && u.fit !== 'type' ? computeBalconyBearing(apartments, u.m) : null;
  const effectiveBearing = bear ?? fallbackBearingFromAir(u.air);

  const seaBreeze = bear != null ? Math.abs(((bear - 270 + 540) % 360) - 180) <= 50 : u.air.includes('W');
  const morningSun = bear != null ? Math.abs(((bear - 90 + 540) % 360) - 180) <= 50 : u.air.includes('E');
  const southSun = bear != null ? Math.abs(((bear - 180 + 540) % 360) - 180) <= 50 : u.air.includes('S');

  const own = bldById[u.b];
  if (!own) {
    return {
      balconyBearing: bear,
      effectiveBearing,
      facingBuildingId: null,
      facingDistanceM: null,
      facingMaxFloor: null,
      blockingNeighbor: null,
      clearsFacingRoof: false,
      openView: false,
      seaView: 'none',
      seaViewPct: 0,
      parkView: false,
      highway4DistM: 445,
      seaBreeze,
      morningSun,
      southSun,
    };
  }

  const rad = (effectiveBearing * Math.PI) / 180;
  const dx0 = Math.sin(rad);
  const dy0 = Math.cos(rad);
  const fd = facadeDistance(own, dx0, dy0);
  const ox = own.label[0] + dx0 * (fd + 0.6);
  const oy = own.label[1] + dy0 * (fd + 0.6);
  const eyeY = (u.floor - baseFloor(own)) * FLOOR_H + 1.65;
  const highway4DistM = Math.max(0, Math.round(Math.abs(ox - HIGHWAY_4_X)));

  // 1. Internal 15-building Shmurat Almogim sightline check (±18° fan within 115 m)
  let nearest: { b: BuildingDef; dist: number } | null = null;
  for (const deltaDeg of [-18, 0, 18]) {
    const r = ((effectiveBearing + deltaDeg) * Math.PI) / 180;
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

  // 2. Surrounding Neot Navon neighbor tower blockage check (±22° fan within 240 m)
  let blockingNb: { nb: NeighborObstacle; dist: number } | null = null;
  for (const deltaDeg of [-22, -11, 0, 11, 22]) {
    const r = ((effectiveBearing + deltaDeg) * Math.PI) / 180;
    const dx = Math.sin(r);
    const dy = Math.cos(r);
    for (const nb of NEIGHBOR_OBSTACLES) {
      const hit = nb.hit(ox, oy, dx, dy);
      // Blocks view if neighbor roof rises above eye level
      if (hit != null && hit <= 240 && nb.topY >= eyeY - 1.0) {
        if (!blockingNb || hit < blockingNb.dist) blockingNb = { nb, dist: hit };
      }
    }
  }

  // 3. Real 3D Mediterranean Sea Visibility Raycast (9-ray panoramic balcony fan ±60° toward shoreline wx = -1258)
  //    Only units with a westward balcony or W exposure can see the Mediterranean Sea!
  let seaRaysTotal = 0;
  let seaRaysClear = 0;
  const canLookWest = seaBreeze || u.air.includes('W');
  if (canLookWest) {
    const seaFanAngles = [-60, -45, -30, -15, 0, 15, 30, 45, 60];
    const baseSeaBearing = seaBreeze && bear != null ? bear : 270;
    // When evaluating sea view from a West window on a non-West balcony, anchor the ray origin on the West facade
    // so rays never pass through the unit's own building footprint!
    const useWestOrigin = Math.abs(((baseSeaBearing - effectiveBearing + 540) % 360) - 180) > 45;
    const seaOriginRad = (baseSeaBearing * Math.PI) / 180;
    const sdx0 = Math.sin(seaOriginRad);
    const sdy0 = Math.cos(seaOriginRad);
    const seaFd = useWestOrigin ? facadeDistance(own, sdx0, sdy0) : fd;
    const seaOx = useWestOrigin ? own.label[0] + sdx0 * (seaFd + 0.6) : ox;
    const seaOy = useWestOrigin ? own.label[1] + sdy0 * (seaFd + 0.6) : oy;

    for (const deltaDeg of seaFanAngles) {
      const r = ((baseSeaBearing + deltaDeg) * Math.PI) / 180;
      const dx = Math.sin(r);
      const dy = Math.cos(r);
      if (dx >= -0.25) continue; // Not aiming toward the western coastline
      seaRaysTotal++;
      const tSea = (SEA_SHORELINE_X - seaOx) / dx;
      if (tSea <= 0) continue;

      let blocked = false;
      // Check against our 14 other Shmurat Almogim buildings
      for (const other of buildings) {
        if (other.id === own.id) continue;
        const hit = rayIntersectPoly(seaOx, seaOy, dx, dy, other.poly);
        if (hit != null && hit < tSea) {
          const otherTopY = (other.maxFloor - baseFloor(other) + 1) * FLOOR_H;
          // Sightline to the sea surface slopes down from eyeY at t=0 to 0 at t=tSea
          const rayYAtHit = eyeY * (1 - hit / tSea);
          if (otherTopY >= rayYAtHit) {
            blocked = true;
            break;
          }
        }
      }
      if (!blocked) {
        // Check against all Neot Navon & coastal corridor buildings (including WZN Neot Yam & Dado beach towers!)
        for (const nb of NEIGHBOR_OBSTACLES) {
          const hit = nb.hit(seaOx, seaOy, dx, dy);
          if (hit != null && hit < tSea && nb.topY >= eyeY * (1 - hit / tSea)) {
            blocked = true;
            break;
          }
        }
      }
      if (!blocked) seaRaysClear++;
    }
  }

  const seaViewPct = seaRaysTotal > 0 ? Math.round((seaRaysClear / seaRaysTotal) * 100) : 0;
  const seaView: SeaViewLevel =
    seaViewPct >= 55 ? 'direct' : seaViewPct >= 15 ? 'partial' : 'none';

  // 4. Protected Park / Green Promenade Frontage Check
  const clearsFacingRoof = !nearest || u.floor > nearest.b.maxFloor;
  const sampleX = ox + dx0 * 32;
  const sampleY = oy + dy0 * 32;
  const hitsSwPark = sampleX >= -122 && sampleX <= -6 && sampleY >= -86 && sampleY <= -22;
  const hitsGreenSpine = sampleX >= -16 && sampleX <= 16 && sampleY >= -86 && sampleY <= 95;
  const parkView = (hitsSwPark || hitsGreenSpine) && (!nearest || nearest.dist >= 32 || clearsFacingRoof);

  // Open view requires clearing internal buildings AND not being tightly boxed in (< 55 m) by a taller neighbor
  const tightlyBlockedByNeighbor = blockingNb != null && blockingNb.dist < 55;
  const openView = (clearsFacingRoof || (nearest != null && nearest.dist >= 55)) && !tightlyBlockedByNeighbor;

  return {
    balconyBearing: bear,
    effectiveBearing,
    facingBuildingId: nearest ? nearest.b.id : null,
    facingDistanceM: nearest ? Math.round(nearest.dist) : null,
    facingMaxFloor: nearest ? nearest.b.maxFloor : null,
    blockingNeighbor: blockingNb
      ? {
          id: blockingNb.nb.id,
          labelEn: blockingNb.nb.labelEn,
          labelHe: blockingNb.nb.labelHe,
          developerEn: blockingNb.nb.developerEn,
          distM: Math.round(blockingNb.dist),
          floors: blockingNb.nb.floors,
        }
      : null,
    clearsFacingRoof,
    openView,
    seaView,
    seaViewPct,
    parkView,
    highway4DistM,
    seaBreeze,
    morningSun,
    southSun,
  };
}

/** Auto-generates scannable buyer badges for quick decision-making. */
export function computeUnitBadges(u: InventoryUnit, view: ViewAnalysis, p25TargetPpm: number): SmartBadge[] {
  const badges: SmartBadge[] = [];
  if (view.seaView === 'direct') badges.push({ key: 'badgeSeaView', tone: 'sky' });
  else if (view.seaView === 'partial') badges.push({ key: 'badgePartialSea', tone: 'sky' });
  else if (view.parkView) badges.push({ key: 'badgeParkView', tone: 'emerald' });
  else if (view.openView) badges.push({ key: 'badgeOpenView', tone: 'emerald' });

  if (view.seaView === 'none' && view.seaBreeze) badges.push({ key: 'badgeSeaBreeze', tone: 'sky' });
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
 * the buyer's preference weights (budget, view, sun, size), now incorporating real 3D
 * Mediterranean Sea line-of-sight, protected park frontage, and future neighbor tower clearance!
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

  // 2. Real 3D View, Sea & Park Clearance score (0..100)
  let viewScore = 25;
  if (view.openView) viewScore += 28;
  else if (view.facingDistanceM != null) viewScore += Math.min(20, Math.round(view.facingDistanceM * 0.38));
  if (view.seaView === 'direct') viewScore += 26;
  else if (view.seaView === 'partial') viewScore += 15;
  else if (view.parkView) viewScore += 16;
  if (view.seaBreeze) viewScore += 10;
  viewScore += Math.min(14, Math.max(0, u.floor) * 1.5);
  viewScore = Math.min(100, Math.round(viewScore));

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
