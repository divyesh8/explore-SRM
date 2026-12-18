import { useRef, useState } from 'react';
import { input, isTouchDevice } from '../../game/input';
import { useGameStore } from '../../store/gameStore';

/**
 * Mobile virtual controls:
 * - Left thumb: virtual analog joystick
 * - Right area: touch drag to rotate camera
 * - Action buttons: Jump, Sprint toggle, and Interact (E)
 */
export function MobileControls() {
  const paused = useGameStore((s) => s.paused);
  const sign = useGameStore((s) => s.sign);
  const prompt = useGameStore((s) => s.prompt);
  const seated = useGameStore((s) => s.seated);

  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [sprintOn, setSprintOn] = useState(false);

  const stickTouchId = useRef<number | null>(null);
  const stickOrigin = useRef({ x: 0, y: 0 });
  const lookTouchId = useRef<number | null>(null);
  const lookPrev = useRef({ x: 0, y: 0 });

  if (!isTouchDevice() || paused || sign) return null;

  const MAX_R = 44;

  return (
    <div className="pointer-events-none fixed inset-0 z-25 select-none">
      {/* Right-half touch camera drag zone */}
      <div
        className="pointer-events-auto absolute top-20 right-0 bottom-0 left-1/2 touch-none"
        onTouchStart={(e) => {
          if (lookTouchId.current !== null) return;
          const t = e.changedTouches[0];
          lookTouchId.current = t.identifier;
          lookPrev.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === lookTouchId.current) {
              input.lookDX += (t.clientX - lookPrev.current.x) * 2.1;
              input.lookDY += (t.clientY - lookPrev.current.y) * 2.1;
              lookPrev.current = { x: t.clientX, y: t.clientY };
            }
          }
        }}
        onTouchEnd={(e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === lookTouchId.current) {
              lookTouchId.current = null;
            }
          }
        }}
      />

      {/* Bottom-left Virtual Joystick */}
      <div
        className="pointer-events-auto absolute bottom-8 left-7 flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 border-white/25 bg-slate-950/45 backdrop-blur"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          const rect = e.currentTarget.getBoundingClientRect();
          stickTouchId.current = t.identifier;
          stickOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        }}
        onTouchMove={(e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === stickTouchId.current) {
              let dx = t.clientX - stickOrigin.current.x;
              let dy = t.clientY - stickOrigin.current.y;
              const d = Math.hypot(dx, dy);
              if (d > MAX_R) {
                dx = (dx / d) * MAX_R;
                dy = (dy / d) * MAX_R;
              }
              setKnob({ x: dx, y: dy });
              input.stick.x = dx / MAX_R;
              input.stick.y = -dy / MAX_R;
            }
          }
        }}
        onTouchEnd={(e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === stickTouchId.current) {
              stickTouchId.current = null;
              setKnob({ x: 0, y: 0 });
              input.stick.x = 0;
              input.stick.y = 0;
            }
          }
        }}
      >
        <div
          className="h-12 w-12 rounded-full border border-amber-300/60 bg-amber-400/80 shadow-lg"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Bottom-right Action Buttons */}
      <div className="pointer-events-auto absolute right-6 bottom-8 flex flex-col items-end gap-3">
        {(prompt || seated) && (
          <button
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              input.interactQueued = true;
            }}
            className="rounded-full border border-amber-300 bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-xl active:scale-95"
          >
            {seated ? 'STAND' : 'INTERACT'}
          </button>
        )}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              const next = !sprintOn;
              setSprintOn(next);
              input.mobileSprint = next;
            }}
            className={`flex h-13 w-13 items-center justify-center rounded-full border text-xs font-bold shadow-lg backdrop-blur ${
              sprintOn
                ? 'border-amber-400 bg-amber-400/85 text-slate-950'
                : 'border-white/25 bg-slate-950/65 text-white'
            }`}
          >
            RUN
          </button>
          <button
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              input.jumpQueued = true;
            }}
            className="flex h-15 w-15 items-center justify-center rounded-full border-2 border-white/30 bg-slate-950/70 text-xs font-extrabold text-white shadow-xl backdrop-blur active:scale-95"
          >
            JUMP
          </button>
        </div>
      </div>
    </div>
  );
}
