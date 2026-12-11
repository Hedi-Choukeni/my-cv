import { useRef, useState } from 'react';
import { ArrowUp, Footprints, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { inputState } from '../../utils/inputState';

export function MobileControls() {
  const phase = useGameStore((s) => s.phase);
  const isTouch = useGameStore((s) => s.isTouchDevice);
  const nearby = useGameStore((s) => s.nearbyInteractable);

  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprintOn, setSprintOn] = useState(false);
  const baseRef = useRef<HTMLDivElement>(null);
  const activeTouchId = useRef<number | null>(null);

  if (!isTouch || phase !== 'exploring') return null;

  const maxRadius = 38;

  const updateJoystick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnobOffset({ x: dx, y: dy });
    inputState.joyX = dx / maxRadius;
    inputState.joyY = dy / maxRadius;
  };

  const resetJoystick = () => {
    activeTouchId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    inputState.joyX = 0;
    inputState.joyY = 0;
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between p-5">
      {/* Virtual Thumbstick */}
      <div
        ref={baseRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          activeTouchId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateJoystick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activeTouchId.current === e.pointerId) {
            e.stopPropagation();
            updateJoystick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (activeTouchId.current === e.pointerId) {
            e.stopPropagation();
            resetJoystick();
          }
        }}
        onPointerCancel={resetJoystick}
        className="pointer-events-auto relative flex h-28 w-28 items-center justify-center rounded-full bg-slate-900/45 backdrop-blur-md border border-white/25 touch-none"
      >
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
          className="h-12 w-12 rounded-full bg-amber-400/90 shadow-lg border-2 border-white/80 transition-transform duration-75"
        />
      </div>

      {/* Right Action Buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const next = !sprintOn;
              setSprintOn(next);
              inputState.touchSprint = next;
            }}
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border backdrop-blur-md shadow-lg transition ${
              sprintOn
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-slate-900/55 text-white border-white/20'
            }`}
            aria-label="Toggle Sprint"
          >
            <Footprints className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              inputState.jumpQueued = true;
            }}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900/55 text-white border border-white/20 backdrop-blur-md shadow-lg active:scale-95"
            aria-label="Jump"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          disabled={!nearby}
          onClick={() => {
            inputState.interactQueued = true;
          }}
          className={`flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold shadow-xl border transition ${
            nearby
              ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 border-white/60 scale-105'
              : 'bg-slate-900/40 text-white/40 border-white/10'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>{nearby ? 'INTERACT' : 'EXPLORE'}</span>
        </button>
      </div>
    </div>
  );
}
