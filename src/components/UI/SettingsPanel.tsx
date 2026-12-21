import { useGameStore, type GraphicsQuality, type TimeOfDay } from '../../store/gameStore';

export function SettingsPanel({ onClose }: { onClose?: () => void }) {
  const settings = useGameStore((s) => s.settings);
  const setSettings = useGameStore((s) => s.setSettings);
  const alignmentDebug = useGameStore((s) => s.alignmentDebug);
  const toggleAlignmentDebug = useGameStore((s) => s.toggleAlignmentDebug);
  const topDownCamera = useGameStore((s) => s.topDownCamera);
  const toggleTopDownCamera = useGameStore((s) => s.toggleTopDownCamera);

  const graphicsOpts: { id: GraphicsQuality; label: string; hint: string }[] = [
    { id: 'low', label: 'Low', hint: 'Integrated GPUs • No dynamic shadows' },
    { id: 'medium', label: 'Medium', hint: 'Balanced 60 FPS • Soft shadows' },
    { id: 'high', label: 'High', hint: '2K shadows • Full foliage density' },
  ];

  const timeOpts: { id: TimeOfDay; label: string }[] = [
    { id: 'morning', label: 'Morning' },
    { id: 'afternoon', label: 'Afternoon' },
    { id: 'evening', label: 'Evening' },
  ];

  return (
    <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-950/92 p-6 text-slate-100 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
        <div>
          <h2 className="text-lg font-bold tracking-wide text-white">Settings</h2>
          <p className="text-xs text-slate-400">Graphics, Chennai daylight & camera controls</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10"
          >
            Done
          </button>
        )}
      </div>

      <div className="mt-5 space-y-5 text-sm">
        {/* Graphics quality */}
        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">Graphics Quality</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {graphicsOpts.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSettings({ graphics: g.id })}
                className={`rounded-xl border px-3 py-2.5 text-left transition ${
                  settings.graphics === g.id
                    ? 'border-amber-400 bg-amber-400/15 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="text-xs font-bold">{g.label}</div>
                <div className="mt-0.5 text-[10px] leading-tight text-slate-400">{g.hint}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Time of Day */}
        <div>
          <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">Chennai Daylight</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {timeOpts.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSettings({ timeOfDay: t.id })}
                className={`rounded-xl border py-2 text-xs font-semibold transition ${
                  settings.timeOfDay === t.id
                    ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mouse Sensitivity */}
        <div>
          <div className="flex justify-between text-xs">
            <span className="font-semibold tracking-wider text-slate-300 uppercase">Camera Sensitivity</span>
            <span className="font-mono text-amber-300">{settings.mouseSensitivity.toFixed(1)}×</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={2.5}
            step={0.1}
            value={settings.mouseSensitivity}
            onChange={(e) => setSettings({ mouseSensitivity: Number(e.target.value) })}
            className="mt-1.5 w-full accent-amber-400"
          />
        </div>

        {/* Field of View */}
        <div>
          <div className="flex justify-between text-xs">
            <span className="font-semibold tracking-wider text-slate-300 uppercase">Field of View</span>
            <span className="font-mono text-amber-300">{settings.fov}°</span>
          </div>
          <input
            type="range"
            min={50}
            max={85}
            step={1}
            value={settings.fov}
            onChange={(e) => setSettings({ fov: Number(e.target.value) })}
            className="mt-1.5 w-full accent-amber-400"
          />
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setSettings({ invertY: !settings.invertY })}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
              settings.invertY ? 'border-amber-400/60 bg-amber-400/15 text-white' : 'border-white/10 bg-white/5 text-slate-300'
            }`}
          >
            <span>Invert Y-Axis</span>
            <span className="font-bold">{settings.invertY ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSettings({ showFps: !settings.showFps })}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
              settings.showFps ? 'border-amber-400/60 bg-amber-400/15 text-white' : 'border-white/10 bg-white/5 text-slate-300'
            }`}
          >
            <span>Show FPS Counter</span>
            <span className="font-bold">{settings.showFps ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Developer Alignment Inspection Settings (Phase 9) */}
        <div className="border-t border-white/10 pt-3.5">
          <div className="text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
            Developer Alignment Inspection
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Verify WGS84 coordinates, road centrelines, footprints, bounding boxes & orientations
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={toggleAlignmentDebug}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                alignmentDebug ? 'border-cyan-400/70 bg-cyan-400/15 text-cyan-100' : 'border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              <span>Alignment Debug [F3]</span>
              <span className="font-bold">{alignmentDebug ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTopDownCamera}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                topDownCamera ? 'border-cyan-400/70 bg-cyan-400/15 text-cyan-100' : 'border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              <span>Top-Down View [T]</span>
              <span className="font-bold">{topDownCamera ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
