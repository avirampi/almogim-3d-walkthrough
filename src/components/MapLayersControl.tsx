import { useEffect, useState } from 'react';
import { t, type Lang } from '../domain/i18n';
import type { SiteMapLayer } from '../engine/mapTileLayers';
import type { SiteLandmark } from '../engine/WalkthroughEngine';
import { SunPanel } from './SunPanel';

interface MapLayersControlProps {
  lang: Lang;
  mapLayer: SiteMapLayer;
  showNeighbors: boolean;
  showParking: boolean;
  showRoadLabels: boolean;
  showPlotMarks: boolean;
  rightPanelOpen: boolean;
  inBalconyView?: boolean;
  sunDate: string;
  sunHour: number;
  sunRise: string;
  sunSet: string;
  sunInfo: string;
  onMapLayerChange: (layer: SiteMapLayer) => void;
  onToggleNeighbors: () => void;
  onToggleParking: () => void;
  onToggleRoadLabels: () => void;
  onTogglePlotMarks: () => void;
  onFlyLandmark: (landmark: SiteLandmark) => void;
  onSunDate: (iso: string) => void;
  onSunHour: (h: number) => void;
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


const LANDMARKS: {
  id: SiteLandmark;
  icon: string;
  labelKey: 'viewSite' | 'viewPeres' | 'viewStadium' | 'viewCoast';
  titleEn: string;
  titleHe: string;
}[] = [
  { id: 'site', icon: '🏠', labelKey: 'viewSite', titleEn: 'Focus on Shmurat Almogim', titleHe: 'מבט על שמורת אלמוגים' },
  { id: 'peres', icon: '🏙', labelKey: 'viewPeres', titleEn: 'Look north to Neot Peres & the stadium', titleHe: 'מבט צפונה לנאות פרס ולאצטדיון' },
  { id: 'stadium', icon: '🏟', labelKey: 'viewStadium', titleEn: 'Fly to Sammy Ofer Stadium & Neot Peres', titleHe: 'קפיצה לאצטדיון סמי עופר ונאות פרס' },
  { id: 'coast', icon: '🌊', labelKey: 'viewCoast', titleEn: 'Fly to Mediterranean Sea Coast', titleHe: 'מבט על קו החוף והים התיכון' },
];

export function MapLayersControl({
  lang,
  mapLayer,
  showNeighbors,
  showParking,
  showRoadLabels,
  showPlotMarks,
  rightPanelOpen,
  inBalconyView = false,
  sunDate,
  sunHour,
  sunRise,
  sunSet,
  sunInfo,
  onMapLayerChange,
  onToggleNeighbors,
  onToggleParking,
  onToggleRoadLabels,
  onTogglePlotMarks,
  onFlyLandmark,
  onSunDate,
  onSunHour,
}: MapLayersControlProps) {
  const [openPopover, setOpenPopover] = useState<'none' | 'layers' | 'sun'>('none');

  useEffect(() => {
    if (openPopover === 'none') return;
    // Capture phase + preventDefault: Esc closes only this popover, not the selected unit too
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setOpenPopover('none');
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [openPopover]);
  const he = lang === 'he';
  const active = LAYER_OPTIONS.find((l) => l.id === mapLayer) ?? LAYER_OPTIONS[0];

  const togglePopover = (which: 'layers' | 'sun') =>
    setOpenPopover((cur) => (cur === which ? 'none' : which));

  // Hide desktop landmark jumps when balcony HUD is active or below xl (1280px) while right panel is open;
  // at 1280px+ with rightPanelOpen, md:left-[412px] md:right-[366px] + flex-wrap keeps both rows cleanly clear of sidebars!
  const landmarkBarClass = inBalconyView
    ? 'hidden'
    : rightPanelOpen
      ? 'hidden xl:flex'
      : 'hidden lg:flex';
  const popoverLandmarksClass = inBalconyView
    ? ''
    : rightPanelOpen
      ? 'xl:hidden'
      : 'lg:hidden';

  return (
    <div
      className={`fixed z-20 pointer-events-none transition-all duration-200 ${
        rightPanelOpen
          ? 'top-[calc(max(0.75rem,env(safe-area-inset-top))+4.1rem)] right-3 md:top-3 md:left-[412px] md:right-[366px]'
          : 'top-[calc(max(0.75rem,env(safe-area-inset-top))+4.1rem)] right-3 md:top-3 md:left-[412px] md:right-3'
      }`}
    >
      {/* Unified Top-Right 3D Viewport Toolbar: Quick Landmarks + Sunlight + Map Layers */}
      <div className="flex items-center justify-end gap-1.5 flex-wrap">
        {/* Quick Camera View Jump Pills (Desktop / Tablet) */}
        <div
          className={`${landmarkBarClass} pointer-events-auto glass p-1 items-center gap-0.5 text-[11px] font-semibold`}
          role="group"
          aria-label={he ? 'נקודות מבט מהירות' : 'Quick camera views'}
        >
          {LANDMARKS.map((l) => (
            <button
              key={l.id}
              type="button"
              data-testid={`jump-${l.id}-btn`}
              onClick={() => onFlyLandmark(l.id)}
              className="px-2 py-1 rounded-lg text-slate-200 hover:bg-white/10 transition cursor-pointer"
              title={he ? l.titleHe : l.titleEn}
            >
              <span aria-hidden="true">{l.icon}</span> {t(lang, l.labelKey)}
            </button>
          ))}
        </div>

        {/* Labeled Sunlight Simulator Pill */}
        <button
          type="button"
          onClick={() => togglePopover('sun')}
          aria-expanded={openPopover === 'sun'}
          aria-label={he ? 'סימולטור שמש וצל' : 'Toggle 3D sunlight simulator'}
          data-testid="map-sun-btn"
          className={`hidden md:inline-flex pointer-events-auto glass px-2.5 py-1.5 items-center gap-1.5 text-xs font-semibold cursor-pointer transition hover:bg-slate-800/95 ${
            openPopover === 'sun' ? 'ring-1 ring-amber-400/60 text-amber-200' : 'text-amber-200/90'
          }`}
        >
          <span aria-hidden="true">☀️</span>
          <span>{t(lang, 'sunlight')}</span>
        </button>

        {/* Map Layers Pill Button */}
        <button
          type="button"
          onClick={() => togglePopover('layers')}
          aria-expanded={openPopover === 'layers'}
          aria-label={he ? 'שכבות מפה' : 'Map layers'}
          data-testid="map-layers-btn"
          className={`pointer-events-auto glass px-3 py-1.5 flex items-center gap-2 text-xs font-bold cursor-pointer transition hover:bg-slate-800/95 ${
            openPopover === 'layers' ? 'ring-1 ring-amber-400/60 text-amber-200' : 'text-slate-100'
          }`}
        >
          <span aria-hidden="true">{active.icon}</span>
          <span>{he ? `שכבות · ${active.he}` : `Layers · ${active.en}`}</span>
          <span className="text-[10px] text-slate-400">{openPopover === 'layers' ? '▴' : '▾'}</span>
        </button>
      </div>

      {/* Sunlight Popover */}
      {openPopover === 'sun' && (
        <div className="pointer-events-auto glass mt-2 w-[280px] p-2.5 shadow-2xl ms-auto">
          <SunPanel
            compact
            dateISO={sunDate}
            hour={sunHour}
            rise={sunRise}
            set={sunSet}
            info={sunInfo}
            onDateChange={onSunDate}
            onHourChange={onSunHour}
          />
        </div>
      )}

      {/* Expandable Layer Switcher Panel */}
      {openPopover === 'layers' && (
        <div
          data-testid="map-layers-panel"
          className="pointer-events-auto glass mt-2 w-[278px] p-3 space-y-3 text-xs shadow-2xl ms-auto"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-100">
              {he ? 'שכבת מפת בסיס (1:1)' : 'Base Map Layer (1:1 Scale)'}
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200">
              {he ? '~1.26 ק״מ לים' : '~1.26 km to Sea'}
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

          {/* Mobile / Compact Quick Landmark Jumps inside Layers panel */}
          <div className={`${popoverLandmarksClass} pt-2 border-t border-white/10`}>
            <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
              {he ? 'קפיצה מהירה במפה' : 'Quick Map Views'}
            </div>
            <div className="grid grid-cols-2 gap-1">
              {LANDMARKS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    onFlyLandmark(l.id);
                    setOpenPopover('none');
                  }}
                  title={he ? l.titleHe : l.titleEn}
                  className="py-1.5 px-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[10.5px] font-semibold text-slate-200 cursor-pointer truncate"
                >
                  <span aria-hidden="true">{l.icon}</span> {t(lang, l.labelKey)}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wide">
              {he ? 'שכבות תלת-ממד' : '3D Overlays'}
            </div>
            <label className="flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer">
              <span className="text-[11.5px] text-slate-200">
                🏘 {he ? 'שכונות, סמי עופר וקו החוף' : 'Neighbors, Stadium & Coast'}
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
            <label className="flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer">
              <span className="text-[11.5px] text-slate-200">
                🔢 {he ? 'מספרי מגרשים (תב״ע 304-0086512)' : 'Plot Numbers (zoning plan)'}
              </span>
              <input
                type="checkbox"
                checked={showPlotMarks}
                onChange={onTogglePlotMarks}
                className="accent-violet-400 w-3.5 h-3.5"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
