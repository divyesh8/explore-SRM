import { releaseLock, requestLock } from '../../hooks/useGameInput';
import { useGameStore } from '../../store/gameStore';
import { CampusMapModal } from '../Map/CampusMapModal';
import { SettingsPanel } from './SettingsPanel';

export function PauseMenu() {
  const paused = useGameStore((s) => s.paused);
  const pauseView = useGameStore((s) => s.pauseView);
  const mapOpenedDirect = useGameStore((s) => s.mapOpenedDirect);
  const setPaused = useGameStore((s) => s.setPaused);
  const setPauseView = useGameStore((s) => s.setPauseView);
  const setScreen = useGameStore((s) => s.setScreen);

  if (!paused) return null;

  const resume = () => {
    setPaused(false);
    requestLock();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
      {pauseView === 'map' && (
        <CampusMapModal
          onClose={() => {
            if (mapOpenedDirect) resume();
            else setPauseView('main');
          }}
        />
      )}

      {pauseView === 'settings' && <SettingsPanel onClose={() => setPauseView('main')} />}

      {pauseView === 'main' && (
        <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-slate-950/94 p-6 text-slate-100 shadow-2xl">
          <div className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">Game Paused</div>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">SRM LIFE</h2>
          <p className="text-xs text-slate-400">Your Campus. Your World.</p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={resume}
              className="rounded-xl bg-amber-400 py-3 text-sm font-extrabold tracking-wide text-slate-950 transition hover:bg-amber-300"
            >
              RESUME
            </button>
            <button
              type="button"
              onClick={() => setPauseView('map')}
              className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              MAP
            </button>
            <button
              type="button"
              onClick={() => {
                releaseLock();
                setScreen('customize', true);
              }}
              className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              CHARACTER
            </button>
            <button
              type="button"
              onClick={() => setPauseView('settings')}
              className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              SETTINGS
            </button>
            <button
              type="button"
              onClick={() => {
                releaseLock();
                setScreen('menu');
              }}
              className="mt-2 rounded-xl border border-rose-400/25 bg-rose-500/10 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              RETURN TO MENU
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
