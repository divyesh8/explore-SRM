import { useEffect, useRef } from 'react';
import {
  BUILDINGS,
  CAMPUS_WALL_X,
  computeCampusRoute,
  FOOTPATHS,
  GATE_Z_CENTER,
  GATE_Z_HALF,
  GREEN_AREAS,
  PARKING,
  ROADS,
} from '../../data/campusMap';
import { LANDMARKS } from '../../data/landmarks';
import { cameraState, playerState } from '../../game/GameManager';
import { useGameStore } from '../../store/gameStore';

export function MiniMap({ onOpenFullMap }: { onOpenFullMap: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const discovered = useGameStore((s) => s.discovered);
  const navTargetId = useGameStore((s) => s.navTargetId);
  const discRef = useRef(discovered);
  const navRef = useRef(navTargetId);
  discRef.current = discovered;
  navRef.current = navTargetId;

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const SIZE = 172;
    const SCALE = 0.85; // ~202m view diameter for 500m campus scale

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 50) return;
      last = now;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const px = playerState.position.x;
      const pz = playerState.position.z;
      const half = SIZE / 2;

      const toX = (wx: number) => half + (wx - px) * SCALE;
      const toY = (wz: number) => half + (wz - pz) * SCALE;
      const drawRect = (r: { x1: number; z1: number; x2: number; z2: number }, fill: string, stroke?: string) => {
        const x = toX(r.x1);
        const y = toY(r.z1);
        const w = (r.x2 - r.x1) * SCALE;
        const h = (r.z2 - r.z1) * SCALE;
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, w, h);
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, w, h);
        }
      };

      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.save();
      ctx.beginPath();
      ctx.arc(half, half, half - 2, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = '#1f2e22';
      ctx.fillRect(0, 0, SIZE, SIZE);

      for (const g of GREEN_AREAS) {
        drawRect(g, g.kind === 'water' ? '#1e4d6b' : g.kind === 'field' ? '#365e30' : '#2d4f28');
      }
      for (const p of PARKING) drawRect(p, '#383e47');
      for (const fp of FOOTPATHS) drawRect(fp, '#6c6860');
      for (const r of ROADS) drawRect(r, '#4b525e');

      // Western boundary wall along GST Road
      ctx.strokeStyle = '#dfd1b4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toX(CAMPUS_WALL_X), toY(-215));
      ctx.lineTo(toX(CAMPUS_WALL_X), toY(GATE_Z_CENTER - GATE_Z_HALF));
      ctx.moveTo(toX(CAMPUS_WALL_X), toY(GATE_Z_CENTER + GATE_Z_HALF));
      ctx.lineTo(toX(CAMPUS_WALL_X), toY(165));
      ctx.stroke();

      for (const b of BUILDINGS) {
        drawRect(b, b.color, 'rgba(11,18,32,0.75)');
      }

      // Active navigation route polyline
      if (navRef.current) {
        const lm = LANDMARKS.find((l) => l.id === navRef.current);
        const pt = lm?.navTarget ?? (lm?.mapLabel ? [lm.mapLabel.x, lm.mapLabel.z] : null);
        if (pt) {
          const route = computeCampusRoute(px, pz, pt[0], pt[1]);
          ctx.strokeStyle = '#f5c542';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          route.forEach(([rx, rz], idx) => {
            if (idx === 0) ctx.moveTo(toX(rx), toY(rz));
            else ctx.lineTo(toX(rx), toY(rz));
          });
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      for (const lm of LANDMARKS) {
        if (!lm.mapLabel) continue;
        const isDisc = discRef.current.includes(lm.id);
        ctx.beginPath();
        ctx.arc(toX(lm.mapLabel.x), toY(lm.mapLabel.z), isDisc ? 3 : 2, 0, Math.PI * 2);
        ctx.fillStyle = navRef.current === lm.id ? '#38bdf8' : isDisc ? '#f5c542' : 'rgba(255,255,255,0.35)';
        ctx.fill();
      }

      // Camera cone
      const canvasHeading = -Math.PI / 2 - cameraState.yaw;
      ctx.save();
      ctx.translate(half, half);
      ctx.fillStyle = 'rgba(245, 197, 66, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 28, canvasHeading - 0.48, canvasHeading + 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Player arrow
      ctx.save();
      ctx.translate(half, half);
      ctx.rotate(-playerState.facing);
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0b1220';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -7.5);
      ctx.lineTo(5.5, 5.5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-5.5, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // North badge
      ctx.fillStyle = 'rgba(11,18,32,0.82)';
      ctx.beginPath();
      ctx.arc(half, 12, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5c542';
      ctx.font = '700 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', half, 12.5);

      ctx.restore();
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      title="Open SRM KTR Campus Map (M)"
      className="group relative rounded-full border-2 border-white/20 bg-slate-950/75 p-1 shadow-xl backdrop-blur-md transition hover:border-amber-400/70"
    >
      <canvas ref={canvasRef} width={172} height={172} className="block h-36 w-36 rounded-full sm:h-40 sm:w-40" />
      <span className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/88 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-200 transition group-hover:text-amber-300">
        MAP [M]
      </span>
    </button>
  );
}
