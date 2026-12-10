import { fmtDay, fmtDur, fmtHM, localISO, SUN_T0, SUN_T1, sunBarGradient } from '../domain/solar';
import type { SunHoursReport } from '../types/apartment';

interface SunPanelProps {
  dateISO: string;
  hour: number;
  rise: string;
  set: string;
  info: string;
  sunHours?: SunHoursReport | null;
  compact?: boolean;
  onDateChange: (iso: string) => void;
  onHourChange: (hour: number) => void;
}

const PRESETS = [
  { key: '12-21', label: '21 Dec', title: 'Winter solstice' },
  { key: '03-20', label: '20 Mar', title: 'Equinox' },
  { key: '06-21', label: '21 Jun', title: 'Summer solstice' },
  { key: 'today', label: 'Today', title: 'Today' },
] as const;

export function SunPanel({
  dateISO,
  hour,
  rise,
  set,
  info,
  sunHours,
  compact = false,
  onDateChange,
  onHourChange,
}: SunPanelProps) {
  const md = dateISO.slice(5);
  const todayISO = localISO(new Date());
  const isToday = dateISO === todayISO;
  const tickPct = ((hour - SUN_T0) / (SUN_T1 - SUN_T0)) * 100;

  const pickPreset = (key: string) => {
    if (key === 'today') onDateChange(todayISO);
    else onDateChange(`${dateISO.slice(0, 4)}-${key}`);
  };

  return (
    <div
      className={
        compact
          ? 'bg-white/5 border border-white/10 rounded-xl p-2.5'
          : 'bg-white/5 border border-white/10 rounded-xl p-3'
      }
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Sun &amp; Daylight
        </span>
        <span className="text-xs font-semibold text-amber-400">{fmtHM(hour)}</span>
      </div>

      <div className="flex items-center gap-1.5 mb-1.5">
        <input
          aria-label="Sun date"
          type="date"
          value={dateISO}
          onChange={(e) => onDateChange(e.target.value)}
          className="flex-1 min-w-0 bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-200"
          style={{ colorScheme: 'dark' }}
        />
      </div>

      <div className="grid grid-cols-4 gap-1 mb-2">
        {PRESETS.map((p) => {
          const active = p.key === 'today' ? isToday : md === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => pickPreset(p.key)}
              title={p.title}
              className={`sun-preset ${active ? 'on' : ''}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <input
        aria-label="Time of day"
        type="range"
        min={5}
        max={20.5}
        step={0.25}
        value={hour}
        onChange={(e) => onHourChange(parseFloat(e.target.value))}
        className="w-full"
      />

      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
        <span title="Sunrise">↑ {rise}</span>
        <span className="text-slate-300">{info}</span>
        <span title="Sunset">↓ {set}</span>
      </div>

      {!compact && sunHours && sunHours.spots.length > 0 && (
        <div className="mt-2.5 text-[11px] text-slate-300">
          <div className="flex justify-between text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            <span>Direct sun · {fmtDay(sunHours.dateISO)}</span>
            <span>at 1 m, room centre</span>
          </div>
          {sunHours.spots.map((s) => (
            <div key={s.name}>
              <div className="flex justify-between">
                <span>{s.name}</span>
                <span className={`font-semibold ${s.todayHours ? 'text-amber-400' : 'text-slate-400'}`}>
                  {fmtDur(s.todayHours)}
                </span>
              </div>
              <div className="sun-bar" style={{ background: sunBarGradient(s.samples) }}>
                <i style={{ left: `calc(${tickPct}% - 1px)` }} />
              </div>
            </div>
          ))}
          <table className="sun-table">
            <thead>
              <tr>
                <th />
                {sunHours.spots[0].seasons.map((se) => (
                  <th key={se.label}>{se.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sunHours.spots.map((s) => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  {s.seasons.map((se) => (
                    <td key={se.label}>{fmtDur(se.hours)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-[10px] text-slate-500 mt-1.5 leading-snug">{sunHours.contextNote}</div>
        </div>
      )}
    </div>
  );
}
