import { useEffect, useState } from 'react';
import { LANDMARKS } from '../../data/landmarks';
import { isTouchDevice } from '../../game/input';
import { releaseLock, requestLock } from '../../hooks/useGameInput';
import { useGameStore } from '../../store/gameStore';
import { MiniMap } from '../Map/MiniMap';

function FpsBadge() {
  const [fps, setFps] = useState(60);
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      frames++;
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300 backdrop-blur">
      {fps} FPS
    </div>
  );
}

export function HUD() {
  const currentZone = useGameStore((s) => s.currentZone);
  const currentZoneSub = useGameStore((s) => s.currentZoneSub);
  const prompt = useGameStore((s) => s.prompt);
  const sign = useGameStore((s) => s.sign);
  const setSign = useGameStore((s) => s.setSign);
  const notifications = useGameStore((s) => s.notifications);
  const discovered = useGameStore((s) => s.discovered);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const timeOfDay = useGameStore((s) => s.settings.timeOfDay);
  const showFps = useGameStore((s) => s.settings.showFps);
  const paused = useGameStore((s) => s.paused);
  const setPaused = useGameStore((s) => s.setPaused);
  const setPauseView = useGameStore((s) => s.setPauseView);

  const [locked, setLocked] = useState(Boolean(document.pointerLockElement));
  const touch = isTouchDevice();

  useEffect(() => {
    const onLock = () => setLocked(Boolean(document.pointerLockElement));
    document.addEventListener('pointerlockchange', onLock);
    return () => document.removeEventListener('pointerlockchange', onLock);
  }, []);

  const totalDiscoverable = LANDMARKS.filter((l) => l.discoverable).length;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-5">
      {/* Top Row: Location Badge (Left), Discovery Notifications (Center), MiniMap & Quick Actions (Right) */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left Location HUD */}
        <div className="flex flex-col gap-1.5">
          <div className="rounded-2xl border border-white/15 bg-slate-950/75 px-4 py-2.5 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f5c542]" />
              <span className="text-[10px] font-bold tracking-widest text-amber-300/90 uppercase">
                SRM KTR  •  PROTOTYPE
              </span>
            </div>
            <div className="mt-0.5 text-sm font-bold text-white sm:text-base">
              {currentZone ?? 'Outer Road'}
            </div>
            {currentZoneSub && (
              <div className="text-xs font-medium text-sky-300">{currentZoneSub}</div>
            )}
            <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
              <span className="capitalize">{timeOfDay}</span>
              <span>•</span>
              <span>
                Landmarks: <strong className="text-slate-200">{discovered.length}/{totalDiscoverable}</strong>
              </span>
            </div>
          </div>

          {showFps && (
            <div className="w-fit">
              <FpsBadge />
            </div>
          )}
        </div>

        {/* Top-Center Discovery Toasts */}
        <div className="flex max-w-md flex-col items-center gap-2 pt-1">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="animate-[fadeIn_0.25s_ease-out] rounded-2xl border border-amber-400/45 bg-slate-950/88 px-4 py-2.5 text-center shadow-2xl backdrop-blur-md"
            >
              <div className="text-xs font-bold tracking-wide text-amber-300">{n.title}</div>
              {n.body && <div className="mt-0.5 text-[11px] text-slate-300">{n.body}</div>}
            </div>
          ))}
        </div>

        {/* Top-Right MiniMap + Camera / Pause Buttons */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <MiniMap
            onOpenFullMap={() => {
              releaseLock();
              setPaused(true);
              setPauseView('map');
            }}
          />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleCameraMode}
              className="rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur transition hover:border-amber-400/60"
              title="Switch Camera Perspective (V)"
            >
              {cameraMode === 'third' ? '3rd Person [V]' : '1st Person [V]'}
            </button>
            <button
              type="button"
              onClick={() => {
                releaseLock();
                setPaused(true);
              }}
              className="rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur transition hover:border-amber-400/60"
              title="Pause Menu (ESC)"
            >
              Menu [ESC]
            </button>
          </div>
        </div>
      </div>

      {/* Subtle First-Person Reticle */}
      {cameraMode === 'first' && !paused && !sign && (
        <div className="pointer-events-none fixed top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 shadow-[0_0_4px_rgba(0,0,0,0.9)]" />
      )}

      {/* Bottom Row: Interaction Prompt & Controls Strip */}
      <div className="flex flex-col items-center gap-2.5 pb-1">
        {prompt && !paused && !sign && (
          <div className="flex items-center gap-2 rounded-full border border-amber-400/50 bg-slate-950/88 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md sm:text-sm">
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-amber-400 px-1.5 text-[11px] font-extrabold text-slate-950">
              E
            </span>
            <span>{prompt}</span>
          </div>
        )}

        {!touch && !locked && !paused && !sign && (
          <button
            type="button"
            onClick={() => requestLock()}
            className="pointer-events-auto rounded-full border border-white/20 bg-slate-950/80 px-3.5 py-1 text-[11px] font-medium text-slate-200 shadow-lg backdrop-blur transition hover:border-amber-400/60"
          >
            Click screen to lock mouse camera  •  WASD Move  •  Shift Sprint  •  Space Jump  •  Scroll Zoom
          </button>
        )}
      </div>

      {/* Campus Signboard Reader Modal */}
      {sign && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-slate-950/95 p-6 text-slate-100 shadow-2xl">
            <div className="text-[11px] font-bold tracking-widest text-amber-300 uppercase">Campus Signboard</div>
            <h3 className="mt-1 text-lg font-bold text-white">{sign.title}</h3>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">{sign.body}</p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSign(null);
                  requestLock();
                }}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
              >
                Close [E]
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
