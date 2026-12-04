import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { APARTMENTS } from '../data/apartments';
import { BUILDINGS } from '../data/siteData';
import { computeBalconyBearing, facadeDistance, resolveUnitKey } from '../domain/orientation';
import { sunDirectionVec } from '../domain/solar';

describe('Coordinate frame & orientation consistency', () => {
  it('agrees across sunDirectionVec, Three.js ctxGroup Y-rotation (-northDeg), and balconyBearing', () => {
    for (const northDeg of [0, 90, 180, 270]) {
      for (const az of [0, 45, 90, 135, 180, 225, 270, 315]) {
        const [sx, sy, sz] = sunDirectionVec(0, az, northDeg, false);
        const sunVec = new THREE.Vector3(sx, sy, sz);

        // North-up site vector for true compass bearing `az`, rotated by -northDeg around +Y
        const rad = THREE.MathUtils.degToRad(az);
        const siteVec = new THREE.Vector3(Math.sin(rad), 0, -Math.cos(rad));
        siteVec.applyEuler(new THREE.Euler(0, -THREE.MathUtils.degToRad(northDeg), 0));

        expect(sunVec.distanceTo(siteVec)).toBeLessThan(1e-9);

        // Inverse check: plan angle -> true compass bearing matches (planAngle - northDeg) mod 360
        const planAngle = (((Math.atan2(sx, -sz) * 180) / Math.PI) + 360) % 360;
        const trueBearing = (((planAngle - northDeg) % 360) + 360) % 360;
        const angularDiff = Math.abs(((trueBearing - az + 540) % 360) - 180);
        expect(angularDiff).toBeLessThan(1e-6);
      }
    }
  });

  it('places noon South sun, evening West sun, and neighbours correctly for T-T5G@2B-2-4 (northDeg=270)', () => {
    expect(computeBalconyBearing(APARTMENTS, 'T-T5G@2B-2-4')).toBe(270);
    // Noon South (az=180) -> +X (entry wall, opposite North bedroom spine at -X)
    const [nx, , nz] = sunDirectionVec(0, 180, 270, false);
    expect(Math.hypot(nx - 1, nz)).toBeLessThan(1e-9);
    // Evening West (az=270) -> +Z (shining into West balcony at yp=0)
    const [ex, , ez] = sunDirectionVec(0, 270, 270, false);
    expect(Math.hypot(ex, ez - 1)).toBeLessThan(1e-9);
  });

  it('resolves mirrored and derived types accurately (T-T5C, T-T5A, T-T5E, T-P6C, T-P6.5F)', () => {
    expect(computeBalconyBearing(APARTMENTS, 'T-T5C@D15-2-5')).toBe(90); // East
    expect(computeBalconyBearing(APARTMENTS, 'T-T5C@D13-2-4')).toBe(270); // West (mirrored in D13)
    expect(computeBalconyBearing(APARTMENTS, 'T-T5A@A1-2-4')).toBe(0); // North
    expect(computeBalconyBearing(APARTMENTS, 'T-T5E@A1-2-4')).toBe(180); // South
    expect(computeBalconyBearing(APARTMENTS, 'T-P6A@A1-17')).toBe(270); // West
    expect(computeBalconyBearing(APARTMENTS, 'T-P6C@A1-17')).toBe(270); // West (N↔S mirror of T-P6A)
    expect(computeBalconyBearing(APARTMENTS, 'T-P6.5F@3C-6')).toBe(270); // West (C3/C14)
    expect(computeBalconyBearing(APARTMENTS, 'T-P6.5F@11C-5')).toBe(0); // North (C11 rotated 90°)
    expect(resolveUnitKey(APARTMENTS, 'T-T3H@5B-2-4').key).toBe('T-T3H@5B-2-4');
  });

  it('computes positive finite facadeDistance for all 15 buildings in all 8 directions', () => {
    expect(BUILDINGS).toHaveLength(15);
    for (const b of BUILDINGS) {
      expect(b.poly.length).toBeGreaterThanOrEqual(4);
      for (let deg = 0; deg < 360; deg += 45) {
        const rad = (deg * Math.PI) / 180;
        const d = facadeDistance(b, Math.sin(rad), Math.cos(rad));
        expect(Number.isFinite(d)).toBe(true);
        expect(d).toBeGreaterThan(1.0);
        expect(d).toBeLessThan(80);
      }
    }
  });
});
