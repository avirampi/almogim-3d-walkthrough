import type { CameraMode, EngineSnapshot, RoomMeta } from '../types/apartment';
import { SunPanel } from './SunPanel';

interface ApartmentSidebarProps {
  snapshot: EngineSnapshot;
  rooms: RoomMeta[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSetCamMode: (mode: CameraMode) => void;
  onTeleport: (room: RoomMeta) => void;
  onSunDate: (iso: string) => void;
  onSunHour: (h: number) => void;
  onSetLayer: (key: keyof EngineSnapshot['layers'], visible: boolean) => void;
  onToggleMeasure: () => void;
  onClearMeasure: () => void;
  onUnderlayShow: (show: boolean) => void;
  onUnderlayFile: (file: File) => void;
  onUnderlayPage: (page: number) => void;
  onUnderlayOpacity: (opacity: number) => void;
  onUnderlayOnTop: (onTop: boolean) => void;
  onToggleAlign: () => void;
  onResetUnderlay: () => void;
}

const CAM_MODES: { id: CameraMode; label: string }[] = [
  { id: 'dollhouse', label: 'Dollhouse' },
  { id: 'topdown', label: 'Top-Down' },
  { id: 'fps', label: 'Walk' },
];

export function ApartmentSidebar({
  snapshot,
  rooms,
  open,
  onOpenChange,
  onSetCamMode,
  onTeleport,
  onSunDate,
  onSunHour,
  onSetLayer,
  onToggleMeasure,
  onClearMeasure,
  onUnderlayShow,
  onUnderlayFile,
  onUnderlayPage,
  onUnderlayOpacity,
  onUnderlayOnTop,
  onToggleAlign,
  onResetUnderlay,
}: ApartmentSidebarProps) {
  const quickRooms = rooms.filter((r) => r.quick);

  return (
    <>
      <button
        type="button"
        aria-label="Toggle controls sidebar"
        onClick={() => onOpenChange(!open)}
        className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-2.5 sm:right-3 z-30 bg-slate-900/85 hover:bg-slate-800 backdrop-blur-md border border-white/15 text-white p-2.5 rounded-xl shadow-xl transition cursor-pointer"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Mobile quick camera switcher dock at the bottom (no need to open sidebar just to switch modes) */}
      {!open && (
        <div className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-20">
          <div className="glass p-1 flex items-center gap-1 whitespace-nowrap">
            {CAM_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSetCamMode(m.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer min-h-[38px] whitespace-nowrap ${
                  snapshot.camMode === m.id
                    ? 'bg-sky-500 text-white shadow'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile tap-outside backdrop when sidebar drawer is open */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-20 bg-slate-950/45 backdrop-blur-[2px]"
          onClick={() => onOpenChange(false)}
        />
      )}

      <aside
        aria-label="Apartment controls"
        className={`fixed top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] right-2.5 sm:right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] w-72 max-w-[calc(100vw-1.25rem)] z-30 md:z-20 bg-slate-900/90 md:bg-slate-900/85 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl text-slate-100 flex flex-col overflow-hidden transition-all duration-300 ${
          open
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : 'translate-x-[120%] opacity-0 pointer-events-none'
        }`}
      >
        <div className="p-3.5 overflow-y-auto custom-scroll space-y-4">
          {/* Camera Modes */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Camera Mode
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {CAM_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSetCamMode(m.id)}
                  className={`px-2 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                    snapshot.camMode === m.id
                      ? 'bg-sky-500 text-white shadow'
                      : 'bg-white/10 hover:bg-white/15 text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Room / Apartment Teleport */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              {snapshot.appMode === 'floor' ? 'Jump to Apartment' : 'Quick Room Teleport'}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {quickRooms.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onTeleport(r)}
                  className="px-2.5 py-1.5 rounded-lg text-xs bg-white/10 hover:bg-white/15 border border-white/10 text-left transition truncate cursor-pointer"
                >
                  {r.name.replace(/\s*\(\d+\)/, '')}
                </button>
              ))}
            </div>
          </div>

          {/* Real Haifa Sun & Daylight */}
          <SunPanel
            dateISO={snapshot.sunDate}
            hour={snapshot.sunHour}
            rise={snapshot.sunRise}
            set={snapshot.sunSet}
            info={snapshot.sunInfo}
            sunHours={snapshot.sunHours}
            onDateChange={onSunDate}
            onHourChange={onSunHour}
          />

          {/* Layer Toggles */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Layers
            </div>
            <div className="space-y-1.5">
              {(
                [
                  ['furniture', 'Furniture & Fixtures'],
                  ['labels', 'Room Labels & Dims'],
                  ['grid', '1m × 1m Floor Grid'],
                  ['ceiling', 'Ceiling / Roof Slab'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition"
                >
                  <span className="text-xs">{label}</span>
                  <input
                    type="checkbox"
                    checked={snapshot.layers[key]}
                    onChange={(e) => onSetLayer(key, e.target.checked)}
                    className="accent-sky-400 w-4 h-4 rounded"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Tape Measure */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tape Measure
              </span>
              <span className="text-xs font-bold text-cyan-400">{snapshot.measureReadout}</span>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={onToggleMeasure}
                className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-white/10 transition cursor-pointer ${
                  snapshot.clickTool === 'measure'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-white/10 hover:bg-white/15 text-slate-100'
                }`}
              >
                {snapshot.clickTool === 'measure' ? 'Measuring (Click 2 pts)' : 'Start Measure'}
              </button>
              <button
                type="button"
                onClick={onClearMeasure}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Blueprint Overlay (single apartment mode) */}
          {snapshot.appMode === 'apt' && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Blueprint Overlay
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={snapshot.underlay.show}
                    onChange={(e) => onUnderlayShow(e.target.checked)}
                    className="accent-rose-400 w-3.5 h-3.5"
                  />{' '}
                  Show
                </label>
              </div>
              <div
                className={`text-[11px] leading-snug ${
                  snapshot.underlay.isError ? 'text-rose-300' : 'text-slate-400'
                }`}
              >
                {snapshot.underlay.status}
              </div>
              <div className="flex items-center gap-1.5">
                <label className="flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 border border-white/10 transition cursor-pointer text-center truncate">
                  Choose PDF / image…
                  <input
                    type="file"
                    accept=".pdf,application/pdf,image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) onUnderlayFile(file);
                    }}
                  />
                </label>
                <span className="text-[11px] text-slate-400">Page</span>
                <input
                  aria-label="Blueprint page"
                  type="number"
                  min={1}
                  max={snapshot.underlay.pageCount}
                  value={snapshot.underlay.page}
                  onChange={(e) => onUnderlayPage(parseInt(e.target.value, 10) || 1)}
                  className="w-12 px-1.5 py-1 rounded-md bg-white/10 border border-white/10 text-xs text-slate-100"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 w-12">Opacity</span>
                <input
                  aria-label="Blueprint opacity"
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={snapshot.underlay.opacity}
                  onChange={(e) => onUnderlayOpacity(parseFloat(e.target.value))}
                  className="flex-1"
                />
              </div>
              <label className="flex items-center justify-between px-0.5 text-xs cursor-pointer">
                <span>Draw over model</span>
                <input
                  type="checkbox"
                  checked={snapshot.underlay.onTop}
                  onChange={(e) => onUnderlayOnTop(e.target.checked)}
                  className="accent-rose-400 w-4 h-4"
                />
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={onToggleAlign}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-white/10 transition cursor-pointer ${
                    snapshot.clickTool === 'align'
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/10 hover:bg-white/15 text-slate-100'
                  }`}
                >
                  {snapshot.clickTool === 'align' ? 'Cancel Align' : 'Align (4 clicks)'}
                </button>
                <button
                  type="button"
                  onClick={onResetUnderlay}
                  title="Forget the custom file and alignment for this apartment"
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
