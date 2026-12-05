import { useState } from 'react';
import type { Lang } from '../domain/i18n';
import type { SiteMapLayer } from '../engine/mapTileLayers';

interface MapLayersControlProps {
  lang: Lang;
  mapLayer: SiteMapLayer;
  showNeighbors: boolean;
  showParking: boolean;
  showRoadLabels: boolean;
  rightPanelOpen: boolean;
  onMapLayerChange: (layer: SiteMapLayer) => void;
  onToggleNeighbors: () => void;
  onToggleParking: () => void;
  onToggleRoadLabels: () => void;
}

const LAYER_OPTIONS: {
  id: SiteMapLayer;
  icon: string;
  en: string;
  he: string;
  descEn: string;
  descHe: string;
}[] = [
  {
    id: 'landscape',
    icon: '🌿',
    en: '3D Landscape',
    he: 'נוף תלת-ממד',
    descEn: 'Haifa coastal 3D terrain',
    descHe: 'סביבה חיפאית מלאה',
  },
  {
    id: 'satellite',
    icon: '🛰️',
    en: 'Satellite',
    he: 'לוויין (תצ״א)',
    descEn: 'Real aerial imagery',
    descHe: 'צילום לוויין אמיתי',
  },
  {
    id: 'hybrid',
    icon: '🗺️',
    en: 'Hybrid',
    he: 'היברידי',
    descEn: 'Satellite + roads & plan',
    descHe: 'לוויין + כבישים ותשריט',
  },
  {
    id: 'streets',
    icon: '🧭',
    en: 'Street Map',
    he: 'מפת רחובות',
    descEn: 'Google Maps style roads',
    descHe: 'מפת כבישים ורחובות',
  },
  {
    id: 'plan',
    icon: '📐',
    en: 'Plot Plan',
    he: 'תשריט',
    descEn: 'Architectural CAD grid',
    descHe: 'תשריט אדריכלי 1:1',
  },
];

export function MapLayersControl({
  lang,
  mapLayer,
  showNeighbors,
  showParking,
  showRoadLabels,
  rightPanelOpen,
  onMapLayerChange,
  onToggleNeighbors,
  onToggleParking,
  onToggleRoadLabels,
}: MapLayersControlProps) {
  const [open, setOpen] = useState(false);
  const he = lang === 'he';
  const active = LAYER_OPTIONS.find((l) => l.id === mapLayer) ?? LAYER_OPTIONS[0];

  return (
    <div
      className={`fixed z-20 transition-all duration-200 ${
        rightPanelOpen
          ? 'top-[62px] right-3 md:top-3 md:right-[366px]'
          : 'top-[62px] right-3 md:top-3 md:right-3'
      }`}
    >
      {/* Compact Google-Maps-style Map Layers Pill Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={he ? 'שכבות מפה' : 'Map layers'}
          data-testid="map-layers-btn"
          className={`glass px-3 py-1.5 flex items-center gap-2 text-xs font-bold cursor-pointer transition hover:bg-slate-800/95 ${
            open ? 'ring-1 ring-amber-400/60 text-amber-200' : 'text-slate-100'
          }`}
        >
          <span aria-hidden="true">{active.icon}</span>
          <span>{he ? `שכבות · ${active.he}` : `Layers · ${active.en}`}</span>
          <span className="text-[10px] text-slate-400">{open ? '▴' : '▾'}</span>
        </button>
      </div>

      {/* Expandable Layer Switcher Panel */}
      {open && (
        <div
          data-testid="map-layers-panel"
          className="glass mt-2 w-[272px] p-3 space-y-3 text-xs shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-100">
              {he ? 'שכבת מפת בסיס (1:1)' : 'Base Map Layer (1:1 Scale)'}
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200">
              {he ? '~1.1 ק״מ לים' : '~1.1 km to Sea'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {LAYER_OPTIONS.map((opt) => {
              const isOn = opt.id === mapLayer;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-layer={opt.id}
                  onClick={() => onMapLayerChange(opt.id)}
                  className={`text-start p-2 rounded-xl border transition cursor-pointer ${
                    isOn
                      ? 'bg-amber-400/20 border-amber-400/70 text-amber-100'
                      : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <div className="font-bold text-[11.5px] flex items-center gap-1.5">
                    <span aria-hidden="true">{opt.icon}</span>
                    <span className="truncate">{he ? opt.he : opt.en}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    {he ? opt.descHe : opt.descEn}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wide">
              {he ? 'שכבות תלת-ממד' : '3D Overlays'}
            </div>
            <label className="flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer">
              <span className="text-[11.5px] text-slate-200">
                🏘 {he ? 'מבנים סובבים וקו החוף' : 'Surrounding & Coastal 3D'}
              </span>
              <input
                type="checkbox"
                checked={showNeighbors}
                onChange={onToggleNeighbors}
                className="accent-emerald-400 w-3.5 h-3.5"
              />
            </label>
            <label className="flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer">
              <span className="text-[11.5px] text-slate-200">
                🅿️ {he ? 'חניונים וכניסות לחניון' : 'Parking Lots & Garages'}
              </span>
              <input
                type="checkbox"
                checked={showParking}
                onChange={onToggleParking}
                className="accent-sky-400 w-3.5 h-3.5"
              />
            </label>
            <label className="flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer">
              <span className="text-[11.5px] text-slate-200">
                🛣️ {he ? 'שמות רחובות וכבישים' : 'Road & Street Names'}
              </span>
              <input
                type="checkbox"
                checked={showRoadLabels}
                onChange={onToggleRoadLabels}
                className="accent-amber-400 w-3.5 h-3.5"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
