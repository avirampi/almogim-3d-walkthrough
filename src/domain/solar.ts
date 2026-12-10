/**
 * Real solar position & daylight calculations for Haifa (32.785° N, 34.985° E),
 * using low-precision astronomical almanac equations (≈ 0.3° accuracy) and
 * Asia/Jerusalem timezone DST offsets.
 */

export const HAIFA = { lat: 32.785, lon: 34.985 } as const;

export const COMPASS16 = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
] as const;

export const SUN_T0 = 4;
export const SUN_T1 = 21;
export const SUN_STEP = 1 / 6; // 10-minute slots

export const pad2 = (n: number): string => String(n).padStart(2, '0');

export function fmtHM(hours: number): string {
  const m = Math.round(hours * 60);
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

export function fmtDur(hours: number): string {
  const m = Math.round(hours * 60);
  return m ? `${Math.floor(m / 60)} h ${pad2(m % 60)}` : '—';
}

export function fmtDay(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function localISO(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

const tzCache = new Map<string, number>();

/** UTC offset of Asia/Jerusalem on a date (+2 h IST winter, +3 h IDT summer), cached per date. */
export function tzOffsetMs(dateISO: string): number {
  const cached = tzCache.get(dateISO);
  if (cached !== undefined) return cached;
  const [y, mo, d] = dateISO.split('-').map(Number);
  const utc = Date.UTC(y, mo - 1, d, 10); // ≈ local noon
  let off = 2 * 3600e3;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jerusalem',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(new Date(utc));
    const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
    off = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - utc;
  } catch {
    // Fallback to winter time if ICU tz data is unavailable
  }
  tzCache.set(dateISO, off);
  return off;
}

export interface SolarCoords {
  /** Altitude above horizon in degrees. */
  alt: number;
  /** True compass azimuth in degrees clockwise from true North [0, 360). */
  az: number;
}

/** Solar altitude & azimuth for a local date (YYYY-MM-DD) and local clock hour in Haifa. */
export function sunPosition(dateISO: string, hour: number): SolarCoords {
  const [y, mo, d] = dateISO.split('-').map(Number);
  const ms = Date.UTC(y, mo - 1, d) + hour * 3600e3 - tzOffsetMs(dateISO);
  const n = (ms - Date.UTC(2000, 0, 1, 12)) / 86400e3; // days since J2000.0
  const rad = Math.PI / 180;
  const g = (357.529 + 0.98560028 * n) * rad; // mean anomaly
  const q = 280.459 + 0.98564736 * n; // mean longitude
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * n) * rad; // obliquity
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = 18.697374558 + 24.06570982441908 * n; // hours
  const H = (gmst * 15 + HAIFA.lon) * rad - ra; // hour angle
  const phi = HAIFA.lat * rad;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(
    -Math.cos(dec) * Math.sin(H),
    Math.sin(dec) * Math.cos(phi) - Math.cos(dec) * Math.cos(H) * Math.sin(phi),
  );
  return { alt: alt / rad, az: (((az / rad) % 360) + 360) % 360 };
}

/** Sunrise and sunset local clock hours for Haifa via bisection on solar altitude. */
export function sunTimes(dateISO: string): { rise: number; set: number } {
  const find = (a: number, b: number): number => {
    const up = sunPosition(dateISO, a).alt > 0;
    let lo = a;
    let hi = b;
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      if (sunPosition(dateISO, m).alt > 0 === up) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  return { rise: find(3, 12.5), set: find(12.5, 22) };
}

/**
 * Unit direction vector pointing toward the sun in the active 3D scene frame.
 * - Site frame is north-up (`northDeg = 0`).
 * - Plan frame has true North at `northDeg` degrees clockwise from plan-up (`-Z`),
 *   so a true bearing `az` maps to plan angle `az + northDeg`.
 */
export function sunDirectionVec(
  altDeg: number,
  azDeg: number,
  northDeg: number,
  isSiteFrame: boolean,
): [number, number, number] {
  const b = ((azDeg + (isSiteFrame ? 0 : northDeg)) * Math.PI) / 180;
  const a = (altDeg * Math.PI) / 180;
  return [Math.sin(b) * Math.cos(a), Math.sin(a), -Math.cos(b) * Math.cos(a)];
}

export function formatSunInfo(alt: number, az: number): string {
  return alt > 0
    ? `sun ${Math.round(alt)}° · ${COMPASS16[Math.round(az / 22.5) % 16]} ${Math.round(az)}°`
    : 'below horizon';
}

export function sunBarGradient(samples: (0 | 1 | 2)[]): string {
  const colors = ['#1e293b', '#475569', '#fbbf24'];
  const n = samples.length;
  const stops: string[] = [];
  for (let i = 0; i < n;) {
    let j = i;
    while (j < n && samples[j] === samples[i]) j++;
    stops.push(`${colors[samples[i]]} ${((i / n) * 100).toFixed(2)}% ${((j / n) * 100).toFixed(2)}%`);
    i = j;
  }
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}
