import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export function LoadingScreen() {
  const loaded = useGameStore((s) => s.loaded);
  const [pct, setPct] = useState(18);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (loaded) {
      setPct(100);
      const t = setTimeout(() => setVisible(false), 320);
      return () => clearTimeout(t);
    }
    setVisible(true);
    setPct(24);
    const id = setInterval(() => {
      setPct((p) => (p < 88 ? p + 14 : p));
    }, 120);
    return () => clearInterval(id);
  }, [loaded]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b1220] text-white transition-opacity duration-300 ${
        loaded ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="text-xs font-bold tracking-[0.28em] text-amber-400 uppercase">Kattankulathur  •  Phase 1 Prototype</div>
      <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">SRM LIFE</h1>
      <p className="mt-1 text-sm text-slate-400">Your Campus. Your World.</p>

      <div className="mt-8 w-64 sm:w-80">
        <div className="flex justify-between text-[11px] font-medium text-slate-400">
          <span>{loaded ? 'Entering campus...' : 'Initialising Rapier physics & campus world...'}</span>
          <span className="font-mono text-amber-300">{pct}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mt-6 text-[11px] text-slate-500">
        Tip: Press <span className="text-slate-300">V</span> to switch 3rd / 1st-person camera • <span className="text-slate-300">M</span> for Campus Map
      </div>
    </div>
  );
}
