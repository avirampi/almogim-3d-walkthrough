import { describe, expect, it } from 'vitest';
import { APARTMENTS } from '../data/apartments';
import { NEIGHBOR_CONTEXT_BLOCKS, NEIGHBOR_DEVELOPERS } from '../data/neighborhoodData';
import { BUILDINGS, UNITS_RAW } from '../data/siteData';
import { hydrateUnits } from '../domain/explorer';
import { calcMonthlyPayment, DEFAULT_FINANCE, evaluateUnitFinance } from '../domain/finance';
import { localizeFloor, t, type I18nKey } from '../domain/i18n';
import {
  analyzeUnitView,
  computeMatchScore,
  computeUnitBadges,
  DEFAULT_WEIGHTS,
} from '../domain/viewAnalysis';
import {
  addToWishlist,
  DEFAULT_LOTTERY_POSITION,
  MAX_WISHLIST_ITEMS,
  moveWishlistEntry,
  parseWinnerPlan,
  removeFromWishlist,
  serializeWinnerPlan,
  toggleTakenId,
  updateWishlistEntry,
  type WishlistEntry,
} from '../domain/winnerState';

describe('Winner Decision Platform — Finance, View Analysis, Wishlist, and i18n', () => {
  const units = hydrateUnits(UNITS_RAW);
  const bldById = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));
  const validIds = new Set(units.map((u) => u.id));

  it('extracts official parking spot counts for all 406 units from the ג-4 declaration', () => {
    const withPark = units.filter((u) => u.park != null);
    expect(withPark).toHaveLength(406);
    expect(withPark.every((u) => u.park === 2)).toBe(true);
  });

  it('computes Israeli Mechir Matara mortgage payments and budget fit accurately', () => {
    // ₪1,000,000 at 4.8% for 25 years ≈ ₪5,730/month
    const pmt = calcMonthlyPayment(1_000_000, 4.8, 25);
    expect(pmt).toBeGreaterThan(5650);
    expect(pmt).toBeLessThan(5800);
    expect(calcMonthlyPayment(0, 4.8, 25)).toBe(0);
    expect(calcMonthlyPayment(120_000, 0, 10)).toBe(1000);

    const targetUnit = units.find((u) => u.target && u.price && u.price > 0)!;
    const freeMarketUnit = units.find((u) => !u.price);
    if (freeMarketUnit) {
      expect(evaluateUnitFinance(freeMarketUnit, DEFAULT_FINANCE)).toBeNull();
    }

    // Generous equity & monthly budget -> fit
    const fitRes = evaluateUnitFinance(targetUnit, {
      ...DEFAULT_FINANCE,
      equity: 900_000,
      maxMonthly: 15_000,
    });
    expect(fitRes).not.toBeNull();
    expect(fitRes!.fit).toBe('fit');
    expect(fitRes!.estimatedIndexedPrice).toBeGreaterThan(fitRes!.contractPrice);

    // Very low equity (below statutory floor) -> over
    const overRes = evaluateUnitFinance(targetUnit, {
      ...DEFAULT_FINANCE,
      equity: 50_000,
      maxMonthly: 15_000,
    });
    expect(overRes!.fit).toBe('over');

    // Tight monthly payment (slightly above maxMonthly, <= 1.12x) -> tight
    const tightMax = Math.ceil(fitRes!.monthlyPayment * 0.95);
    const tightRes = evaluateUnitFinance(targetUnit, {
      ...DEFAULT_FINANCE,
      equity: 900_000,
      maxMonthly: tightMax,
    });
    expect(tightRes!.fit).toBe('tight');
  });

  it('analyzes balcony line-of-sight, smart badges, and 0..100 match scores across all 406 units', () => {
    const ppms = units
      .map((u) => u.ppm)
      .filter((p): p is number => p != null)
      .sort((a, b) => a - b);
    const minPpm = ppms[0];
    const maxPpm = ppms[ppms.length - 1];
    const p25Ppm = ppms[Math.floor(ppms.length * 0.25)];

    let openCount = 0;
    let facingCount = 0;

    for (const u of units) {
      const view = analyzeUnitView(u, APARTMENTS, BUILDINGS, bldById);
      if (view.openView) openCount++;
      if (view.facingBuildingId) {
        facingCount++;
        expect(bldById[view.facingBuildingId]).toBeDefined();
        expect(view.facingDistanceM).toBeGreaterThan(0);
        expect(view.facingDistanceM).toBeLessThanOrEqual(115);
      }

      const badges = computeUnitBadges(u, view, p25Ppm);
      expect(badges.length).toBeLessThanOrEqual(4);
      for (const b of badges) {
        expect(t('en', b.key).length).toBeGreaterThan(0);
        expect(t('he', b.key).length).toBeGreaterThan(0);
      }

      const score = computeMatchScore(u, view, DEFAULT_FINANCE, DEFAULT_WEIGHTS, minPpm, maxPpm);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }

    expect(openCount).toBeGreaterThan(50);
    expect(facingCount).toBeGreaterThan(50);
  });

  it('manages ranked A/B/C wishlist, taken tracker, and JSON export/import safely', () => {
    let list: WishlistEntry[] = [];
    list = addToWishlist(list, 'A1-1', 'A');
    list = addToWishlist(list, 'A1-2', 'B');
    list = addToWishlist(list, 'A1-1', 'C'); // duplicate ignored
    expect(list).toHaveLength(2);
    expect(list[0].tier).toBe('A');

    list = updateWishlistEntry(list, 'A1-2', { tier: 'A', note: 'Quiet east morning sun' });
    expect(list[1]).toEqual({ id: 'A1-2', tier: 'A', note: 'Quiet east morning sun' });

    list = moveWishlistEntry(list, 'A1-2', -1);
    expect(list.map((e) => e.id)).toEqual(['A1-2', 'A1-1']);
    // Moving out of bounds is a safe no-op
    expect(moveWishlistEntry(list, 'A1-2', -1).map((e) => e.id)).toEqual(['A1-2', 'A1-1']);

    let taken: string[] = [];
    taken = toggleTakenId(taken, 'A1-1');
    expect(taken).toEqual(['A1-1']);
    taken = toggleTakenId(taken, 'A1-1');
    expect(taken).toEqual([]);
    taken = toggleTakenId(taken, 'B2-5');

    const json = serializeWinnerPlan({
      version: 1,
      lotteryPosition: DEFAULT_LOTTERY_POSITION,
      takenIds: taken,
      wishlist: list,
    });
    const parsed = parseWinnerPlan(json, validIds);
    expect(parsed).toEqual({
      version: 1,
      lotteryPosition: 249,
      takenIds: ['B2-5'],
      wishlist: [
        { id: 'A1-2', tier: 'A', note: 'Quiet east morning sun' },
        { id: 'A1-1', tier: 'A', note: '' },
      ],
    });

    // Rejects invalid JSON and strips non-existent unit IDs
    expect(parseWinnerPlan('{broken json', validIds)).toBeNull();
    const sanitized = parseWinnerPlan(
      JSON.stringify({
        lotteryPosition: 999,
        takenIds: ['FAKE-999', 'A1-1'],
        wishlist: [
          { id: 'FAKE-1', tier: 'A', note: 'bad' },
          { id: 'A1-2', tier: 'C', note: 'good' },
        ],
      }),
      validIds,
    );
    expect(sanitized?.lotteryPosition).toBe(DEFAULT_LOTTERY_POSITION);
    expect(sanitized?.takenIds).toEqual(['A1-1']);
    expect(sanitized?.wishlist).toEqual([{ id: 'A1-2', tier: 'C', note: 'good' }]);

    // Enforces MAX_WISHLIST_ITEMS cap and removal
    let capped: WishlistEntry[] = [];
    for (const u of units.slice(0, MAX_WISHLIST_ITEMS + 10)) {
      capped = addToWishlist(capped, u.id);
    }
    expect(capped).toHaveLength(MAX_WISHLIST_ITEMS);
    capped = removeFromWishlist(capped, units[0].id);
    expect(capped).toHaveLength(MAX_WISHLIST_ITEMS - 1);
  });

  it('provides complete English and Hebrew translations and floor localization', () => {
    const sampleKeys: I18nKey[] = [
      'appTitle',
      'lotterySub',
      'wishlistTitle',
      'surroundingsTitle',
      'budget',
      'list',
      'badgeOpenView',
      'badgeTwoParking',
    ];
    for (const k of sampleKeys) {
      expect(t('en', k).trim().length).toBeGreaterThan(0);
      expect(t('he', k).trim().length).toBeGreaterThan(0);
    }
    expect(localizeFloor('en', -1)).toBe('Lower ground');
    expect(localizeFloor('en', 0)).toBe('Ground floor');
    expect(localizeFloor('en', 4)).toBe('Floor 4');
    expect(localizeFloor('he', -1)).toBe('קרקע תחתונה');
    expect(localizeFloor('he', 0)).toBe('קומת קרקע');
    expect(localizeFloor('he', 4)).toBe('קומה 4');
  });

  it('provides verified Neot Navon neighboring constructors and finite 3D context blocks', () => {
    expect(NEIGHBOR_DEVELOPERS.length).toBeGreaterThanOrEqual(6);
    expect(NEIGHBOR_DEVELOPERS.some((d) => d.isSelf)).toBe(true);
    expect(NEIGHBOR_DEVELOPERS.some((d) => d.id === 'sela-issta-barel')).toBe(true);
    for (const d of NEIGHBOR_DEVELOPERS) {
      expect(d.developerEn.length).toBeGreaterThan(0);
      expect(d.developerHe.length).toBeGreaterThan(0);
    }

    expect(NEIGHBOR_CONTEXT_BLOCKS.length).toBeGreaterThanOrEqual(12);
    for (const nb of NEIGHBOR_CONTEXT_BLOCKS) {
      expect(Number.isFinite(nb.cx)).toBe(true);
      expect(Number.isFinite(nb.cy)).toBe(true);
      expect(nb.w).toBeGreaterThan(10);
      expect(nb.d).toBeGreaterThan(10);
      expect(nb.floors).toBeGreaterThanOrEqual(1);
    }
  });

  it('computes real 3D sea-view clearance, park frontage, neighbor towers & Highway 4 acoustic distance', () => {
    let seaCount = 0;
    let parkCount = 0;
    let blockingNbCount = 0;
    for (const u of units) {
      const v = analyzeUnitView(u, APARTMENTS, BUILDINGS, bldById);
      expect(v.effectiveBearing).toBeGreaterThanOrEqual(0);
      expect(v.effectiveBearing).toBeLessThan(360);
      expect(v.seaViewPct).toBeGreaterThanOrEqual(0);
      expect(v.seaViewPct).toBeLessThanOrEqual(100);
      expect(v.highway4DistM).toBeGreaterThan(250);
      expect(v.highway4DistM).toBeLessThan(700);
      if (v.seaView !== 'none') seaCount++;
      if (v.parkView) parkCount++;
      if (v.blockingNeighbor) blockingNbCount++;
    }
    // Upper west-facing tower units should clear western buildings to see the Mediterranean Sea
    expect(seaCount).toBeGreaterThan(10);
    // Park-facing units (SW Park & Central Green Spine) should be detected
    expect(parkCount).toBeGreaterThan(20);
    // Adjacent north/west/east units should detect surrounding future neighbor plots
    expect(blockingNbCount).toBeGreaterThan(20);

    // High floor on Tower A1 west stack should have strictly better or equal sea visibility than floor 1
    const a1Low = units.find((u) => u.b === 'A1' && u.floor === 1 && u.air.includes('W'))!;
    const a1High = units.find((u) => u.b === 'A1' && u.floor === 16 && u.air.includes('W'))!;
    const vLow = analyzeUnitView(a1Low, APARTMENTS, BUILDINGS, bldById);
    const vHigh = analyzeUnitView(a1High, APARTMENTS, BUILDINGS, bldById);
    expect(vHigh.seaViewPct).toBeGreaterThanOrEqual(vLow.seaViewPct);
    expect(vHigh.seaView).not.toBe('none');
  });
});
