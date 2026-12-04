import { describe, expect, it } from 'vitest';
import {
  fmtDur,
  fmtHM,
  formatSunInfo,
  sunBarGradient,
  sunPosition,
  sunTimes,
  tzOffsetMs,
} from '../domain/solar';

describe('Haifa solar & daylight domain math', () => {
  it('returns UTC+2 (IST) in winter and UTC+3 (IDT) in summer for Asia/Jerusalem', () => {
    expect(tzOffsetMs('2026-01-15')).toBe(2 * 3600e3);
    expect(tzOffsetMs('2026-12-21')).toBe(2 * 3600e3);
    expect(tzOffsetMs('2026-06-21')).toBe(3 * 3600e3);
    expect(tzOffsetMs('2026-08-15')).toBe(3 * 3600e3);
  });

  it('formats all 365 days of 2026 sunrise/sunset without 1-hour :60 wrap bugs', () => {
    expect(fmtHM(0)).toBe('00:00');
    expect(fmtHM(5.99599)).toBe('06:00');
    expect(fmtHM(16.99404)).toBe('17:00');
    expect(fmtHM(18.99625)).toBe('19:00');
    expect(fmtHM(11.5)).toBe('11:30');

    for (let doy = 0; doy < 365; doy++) {
      const iso = new Date(Date.UTC(2026, 0, 1 + doy)).toISOString().slice(0, 10);
      const { rise, set } = sunTimes(iso);
      expect(rise).toBeGreaterThan(4.5);
      expect(rise).toBeLessThan(7.5);
      expect(set).toBeGreaterThan(16.0);
      expect(set).toBeLessThan(20.5);
      for (const val of [rise, set]) {
        const m = Math.round(val * 60);
        const expected = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
        expect(fmtHM(val)).toBe(expected);
      }
    }
  });

  it('formats durations cleanly', () => {
    expect(fmtDur(0)).toBe('—');
    expect(fmtDur(1.5)).toBe('1 h 30');
    expect(fmtDur(3 + 59.8 / 60)).toBe('4 h 00');
  });

  it('computes accurate Haifa solstice/equinox altitudes and compass quadrants', () => {
    const winter = sunPosition('2026-12-21', 11.67);
    expect(winter.alt).toBeGreaterThan(32);
    expect(winter.alt).toBeLessThan(36);
    expect(Math.abs(winter.az - 180)).toBeLessThan(5);

    const equinox = sunPosition('2026-03-20', 11.8);
    expect(equinox.alt).toBeGreaterThan(55);
    expect(equinox.alt).toBeLessThan(59);
    expect(Math.abs(equinox.az - 180)).toBeLessThan(5);

    const summer = sunPosition('2026-06-21', 12.68);
    expect(summer.alt).toBeGreaterThan(79);
    expect(summer.alt).toBeLessThan(82);
    expect(Math.abs(summer.az - 180)).toBeLessThan(5);

    expect(sunPosition('2026-03-20', 8.0).az).toBeGreaterThan(90);
    expect(sunPosition('2026-03-20', 8.0).az).toBeLessThan(130);
    expect(sunPosition('2026-03-20', 16.0).az).toBeGreaterThan(230);
    expect(sunPosition('2026-03-20', 16.0).az).toBeLessThan(270);
  });

  it('formats sun info and linear-gradient sun bars', () => {
    expect(formatSunInfo(-3, 290)).toBe('below horizon');
    expect(formatSunInfo(45.2, 180)).toContain('sun 45°');
    const grad = sunBarGradient([0, 1, 2, 2, 0]);
    expect(grad).toContain('linear-gradient(90deg,');
    expect(grad).toContain('0.00%');
    expect(grad).toContain('100.00%');
  });
});
