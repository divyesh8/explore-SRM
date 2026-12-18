import { useEffect, useRef } from 'react';
import { BUILDINGS, CAMPUS_WALL_Z, FOOTPATHS, GATE_HALF_WIDTH, GREEN_AREAS, PARKING, ROADS } from '../../data/campusMap';
import { LANDMARKS } from '../../data/landmarks';
import { cameraState, playerState } from '../../game/GameManager';
import { useGameStore } from '../../store/gameStore';

/**
 * Live 2D canvas mini-map rendered at ~20 FPS without triggering React re-renders.
 * North (-Z) is up; +X is right. Centred on the player.
 */
export function MiniMap({ onOpenFullMap }: { onOpenFullMap: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const discovered = useGameStore((s) => s.discovered);
  const discRef = useRef(discovered);
  discRef.current = discovered;

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const SIZE = 168;
    const SCALE = 1.35; // pixels per metre (~124m view window)

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 48) return;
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

      // Circular clip
      ctx.save();
      ctx.beginPath();
      ctx.arc(half, half, half - 2, 0, Math.PI * 2);
      ctx.clip();

      // Base campus ground
      ctx.fillStyle = '#253528';
      ctx.fillRect(0, 0, SIZE, SIZE);

      // Green lawns & fields
      for (const g of GREEN_AREAS) {
        drawRect(g, g.kind === 'field' ? '#36582f' : '#2f5229');
      }
      // Parking
      for (const p of PARKING) drawRect(p, '#393e46');
      // Footpaths
      for (const fp of FOOTPATHS) drawRect(fp, '#6d6961');
      // Roads
      for (const r of ROADS) drawRect(r, '#4b5059');

      // Campus boundary wall line
      ctx.strokeStyle = '#d6c7a9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toX(-120), toY(CAMPUS_WALL_Z));
      ctx.lineTo(toX(-GATE_HALF_WIDTH), toY(CAMPUS_WALL_Z));
      ctx.moveTo(toX(GATE_HALF_WIDTH), toY(CAMPUS_WALL_Z));
      ctx.lineTo(toX(120), toY(CAMPUS_WALL_Z));
      ctx.stroke();

      // Buildings
      for (const b of BUILDINGS) {
        drawRect(b, b.enterable ? '#d8b779' : '#9c9384', 'rgba(15,23,42,0.7)');
      }

      // Discovered landmark pins
      for (const lm of LANDMARKS) {
        if (!lm.mapLabel) continue;
        const isDisc = discRef.current.includes(lm.id);
        const lx = toX(lm.mapLabel.x);
        const ly = toY(lm.mapLabel.z);
        ctx.beginPath();
        ctx.arc(lx, ly, isDisc ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = isDisc ? '#f5c542' : 'rgba(255,255,255,0.35)';
        ctx.fill();
      }

      // Camera view cone
      const camYaw = cameraState.yaw;
      ctx.save();
      ctx.translate(half, half);
      // yaw 0 looks toward -Z (up on canvas = -PI/2 in canvas arc angle)
      const canvasHeading = -Math.PI / 2 - camYaw;
      ctx.fillStyle = 'rgba(245, 197, 66, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 28, canvasHeading - 0.48, canvasHeading + 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Player arrow (facing direction)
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
      ctx.fillStyle = 'rgba(11,18,32,0.78)';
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
      title="Open Campus Map (M)"
      className="group relative rounded-full border-2 border-white/20 bg-slate-950/75 p-1 shadow-xl backdrop-blur-md transition hover:border-amber-400/70"
    >
      <canvas ref={canvasRef} width={168} height={168} className="block h-36 w-36 rounded-full sm:h-40 sm:w-40" />
      <span className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/85 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-slate-200 opacity-85 transition group-hover:text-amber-300">
        MAP [M]
      </span>
    </button>
  );
}
