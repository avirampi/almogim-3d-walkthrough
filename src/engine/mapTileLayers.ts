import * as THREE from 'three';
import { SITE_GEO_ORIGIN } from '../data/neighborhoodData';

export type SiteMapLayer = 'landscape' | 'satellite' | 'hybrid' | 'streets' | 'plan';

export interface RegionalGroundBounds {
  w: number;
  h: number;
  cx: number;
  cy: number;
}

/** Convert WGS84 (lat, lon) to continuous Web Mercator tile coordinates at zoom `z`. */
export function latLonToTileFrac(lat: number, lon: number, z: number): { x: number; y: number } {
  const n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const rad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  return { x, y };
}

/** Convert site world metres (wx East, wy North) to WGS84 (lat, lon) around Shmurat Almogim. */
export function worldToLatLon(wx: number, wy: number): { lat: number; lon: number } {
  return {
    lat: SITE_GEO_ORIGIN.lat + wy / SITE_GEO_ORIGIN.metersPerDegLat,
    lon: SITE_GEO_ORIGIN.lon + wx / SITE_GEO_ORIGIN.metersPerDegLon,
  };
}

interface TileSource {
  url: (z: number, x: number, y: number) => string;
  alpha?: number;
}

const TILE_SOURCES: Record<'satellite' | 'hybrid' | 'streets', TileSource[]> = {
  satellite: [
    {
      url: (z, x, y) =>
        `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
    },
  ],
  hybrid: [
    {
      url: (z, x, y) =>
        `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
    },
    {
      url: (z, x, y) =>
        `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/${z}/${y}/${x}`,
      alpha: 0.92,
    },
    {
      url: (z, x, y) =>
        `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`,
      alpha: 0.95,
    },
  ],
  streets: [
    {
      url: (z, x, y) =>
        `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`,
    },
  ],
};

/**
 * Creates a Three.js `CanvasTexture` stitched at exact 1:1 metre scale from live Web Mercator
 * satellite or street map tiles aligned directly to `bounds` around Shmurat Almogim (Haifa).
 *
 * Tiles stream asynchronously with CORS (`crossOrigin = 'anonymous'`), immediately drawing a
 * clean geographic base so the viewport never flashes black, and failing silently if offline.
 */
export function createGeoTileTexture(
  layer: 'satellite' | 'hybrid' | 'streets',
  bounds: RegionalGroundBounds,
  maxAnisotropy: number,
  onTileLoaded?: () => void,
): { texture: THREE.CanvasTexture | null; cancel: () => void } {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return { texture: null, cancel: () => {} };
  }

  const W = 2048;
  const H = Math.round((W * bounds.h) / bounds.w);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: null, cancel: () => {} };

  // Clean instant geographic base while tiles stream in (or if running offline)
  const bgGrad = ctx.createLinearGradient(0, 0, W, 0);
  if (layer === 'streets') {
    bgGrad.addColorStop(0.0, '#a8d5f2');
    bgGrad.addColorStop(0.22, '#f2efe9');
    bgGrad.addColorStop(1.0, '#e8e4da');
  } else {
    bgGrad.addColorStop(0.0, '#13486e');
    bgGrad.addColorStop(0.22, '#6c7c58');
    bgGrad.addColorStop(1.0, '#4d603f');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const wxMin = bounds.cx - bounds.w / 2;
  const wxMax = bounds.cx + bounds.w / 2;
  const wyMin = bounds.cy - bounds.h / 2;
  const wyMax = bounds.cy + bounds.h / 2;

  const nw = worldToLatLon(wxMin, wyMax);
  const se = worldToLatLon(wxMax, wyMin);

  const z = 16; // ~2 m/px ground resolution — 6×5 = 30 tiles covering 2.8×2.2 km cleanly
  const topLeft = latLonToTileFrac(nw.lat, nw.lon, z);
  const botRight = latLonToTileFrac(se.lat, se.lon, z);

  const txMin = Math.floor(topLeft.x);
  const txMax = Math.floor(botRight.x);
  const tyMin = Math.floor(topLeft.y);
  const tyMax = Math.floor(botRight.y);

  const spanX = Math.max(0.0001, botRight.x - topLeft.x);
  const spanY = Math.max(0.0001, botRight.y - topLeft.y);

  let cancelled = false;
  let redrawTimer: ReturnType<typeof setTimeout> | null = null;
  const sources = TILE_SOURCES[layer];

  // Store loaded tile images per layer index so hybrid overlays always composite IN ORDER over satellite
  const tileImages = new Map<string, HTMLImageElement>();
  const redraw = () => {
    redrawTimer = null;
    if (cancelled) return;
    for (let sIdx = 0; sIdx < sources.length; sIdx++) {
      const alpha = sources[sIdx].alpha ?? 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      for (let ty = tyMin; ty <= tyMax; ty++) {
        for (let tx = txMin; tx <= txMax; tx++) {
          const img = tileImages.get(`${sIdx}|${tx}|${ty}`);
          if (!img) continue;
          const dx = ((tx - topLeft.x) / spanX) * W;
          const dy = ((ty - topLeft.y) / spanY) * H;
          const dw = (1 / spanX) * W + 1.0; // +1px bleed eliminates sub-pixel hairline seams
          const dh = (1 / spanY) * H + 1.0;
          ctx.drawImage(img, dx, dy, dw, dh);
        }
      }
      ctx.restore();
    }
    tex.needsUpdate = true;
    onTileLoaded?.();
  };

  // Batch concurrent tile onload bursts so a 90-tile Hybrid load triggers only 2-3 GPU uploads instead of 90!
  const scheduleRedraw = () => {
    if (cancelled || redrawTimer !== null) return;
    redrawTimer = setTimeout(redraw, 110);
  };

  for (let sIdx = 0; sIdx < sources.length; sIdx++) {
    const src = sources[sIdx];
    for (let ty = tyMin; ty <= tyMax; ty++) {
      for (let tx = txMin; tx <= txMax; tx++) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const key = `${sIdx}|${tx}|${ty}`;
        img.onload = () => {
          if (cancelled) return;
          tileImages.set(key, img);
          scheduleRedraw();
        };
        img.onerror = () => {
          // Silently ignore offline/blocked tiles so console remains 100% clean
        };
        img.src = src.url(z, tx, ty);
      }
    }
  }

  return {
    texture: tex,
    cancel: () => {
      cancelled = true;
      if (redrawTimer !== null) {
        clearTimeout(redrawTimer);
        redrawTimer = null;
      }
    },
  };
}
