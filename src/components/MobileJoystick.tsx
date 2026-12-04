import { useRef, useState } from 'react';

interface MobileJoystickProps {
  onMove: (forward: number, right: number) => void;
}

const MAX_RADIUS = 38;

/**
 * Virtual thumbstick for first-person Walk mode on touchscreens / mobile viewports.
 * Uses Pointer Capture so the user can move with their left thumb while simultaneously
 * dragging anywhere else on the 3D canvas with their right thumb to look around.
 */
export function MobileJoystick({ onMove }: MobileJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });

  const updateFromPointer = (clientX: number, clientY: number) => {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy, active: true });
    onMove(-dy / MAX_RADIUS, dx / MAX_RADIUS);
  };

  const reset = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onMove(0, 0);
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Walk mode movement joystick"
      onPointerDown={(e) => {
        e.stopPropagation();
        pointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerId !== pointerIdRef.current) return;
        e.stopPropagation();
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (e.pointerId !== pointerIdRef.current) return;
        e.stopPropagation();
        reset();
      }}
      onPointerCancel={reset}
      className="fixed left-5 bottom-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.75rem))] z-30 w-28 h-28 rounded-full bg-slate-900/65 backdrop-blur-md border border-white/20 shadow-2xl flex items-center justify-center touch-none select-none md:hidden"
    >
      {/* Directional guides */}
      <span className="absolute top-1.5 text-[10px] font-bold text-slate-400 pointer-events-none">▲</span>
      <span className="absolute bottom-1.5 text-[10px] font-bold text-slate-400 pointer-events-none">▼</span>
      <span className="absolute left-2 text-[10px] font-bold text-slate-400 pointer-events-none">◀</span>
      <span className="absolute right-2 text-[10px] font-bold text-slate-400 pointer-events-none">▶</span>

      {/* Movable thumb knob */}
      <div
        className={`w-12 h-12 rounded-full border-2 shadow-lg pointer-events-none transition-colors ${
          knob.active
            ? 'bg-sky-400/90 border-white shadow-sky-500/40'
            : 'bg-white/25 border-white/40'
        }`}
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}
