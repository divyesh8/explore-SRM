import { useEffect, useRef } from 'react';
import {
  BUILDINGS,
  CAMPUS_WALL_SEGMENTS,
  computeCampusRoute,
  COVERED_WALKWAYS,
  localToWorldXZ,
  ORIENTED_GREEN_ZONES,
  ORIENTED_PARKING_ZONES,
  ROAD_CENTRELINES,
  ROUNDABOUTS,
  WATER_POLYGONS,
} from '../../data/campusMap';
import { EXTERNAL_ROADS } from '../../data/external/externalRoads';
import { GST_CARRIAGEWAYS, PEDESTRIAN_OVERBRIDGE } from '../../data/external/highways';
import { RAILWAY_TRACKS } from '../../data/external/railways';
import { EXTERNAL_BUILDINGS, EXTERNAL_WATER_POLYGONS } from '../../data/external/surroundings';
import { LANDMARKS } from '../../data/campusLandmarks';
import { cameraState, playerState } from '../../game/GameManager';
import { useGameStore } from '../../store/gameStore';

export function MiniMap({ onOpenFullMap }: { onOpenFullMap: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navTargetId = useGameStore((s) => s.navTargetId);
  const navRef = useRef(navTargetId);
  navRef.current = navTargetId;

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const SIZE = 172;
    const SCALE = 0.62; // ~275m radius window around player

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

      const drawPoly = (pts: [number, number][], fill: string, stroke?: string) => {
        if (pts.length < 3) return;
        ctx.beginPath();
        pts.forEach(([wx, wz], idx) => {
          const sx = toX(wx);
          const sy = toY(wz);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      };

      const drawOrientedBox = (cx: number, cz: number, w: number, d: number, rotY: number, fill: string) => {
        const hw = w * 0.5;
        const hd = d * 0.5;
        const pts: [number, number][] = [
          localToWorldXZ(cx, cz, rotY, -hw, -hd),
          localToWorldXZ(cx, cz, rotY, hw, -hd),
          localToWorldXZ(cx, cz, rotY, hw, hd),
          localToWorldXZ(cx, cz, rotY, -hw, hd),
        ];
        drawPoly(pts, fill);
      };

      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.save();
      ctx.beginPath();
      ctx.arc(half, half, half - 2, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = '#1e2e21';
      ctx.fillRect(0, 0, SIZE, SIZE);

      // All 4 custom OpenStreetMap lakes (3 campus + NW lake)
      for (const wp of [...WATER_POLYGONS, ...EXTERNAL_WATER_POLYGONS]) {
        drawPoly(wp.points, '#1a587e', 'rgba(96,165,250,0.6)');
      }

      // Oriented green spaces, North Orange Stadium & South sports field
      for (const g of ORIENTED_GREEN_ZONES) {
        drawOrientedBox(
          g.x,
          g.z,
          g.width,
          g.depth,
          g.rotY,
          g.kind === 'water' ? '#1e4d6b' : g.kind === 'stadium' ? '#9e5c34' : g.kind === 'field' ? '#365e30' : '#2d4f28',
        );
      }

      // Covered walkways
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2.2;
      for (const cw of COVERED_WALKWAYS) {
        ctx.beginPath();
        ctx.moveTo(toX(cw.p1[0]), toY(cw.p1[1]));
        ctx.lineTo(toX(cw.p2[0]), toY(cw.p2[1]));
        ctx.stroke();
      }

      // Oriented parking areas
      for (const p of ORIENTED_PARKING_ZONES) {
        drawOrientedBox(p.x, p.z, p.width, p.depth, p.rotY, '#383e47');
      }

      // 3 Electrified Railway Tracks
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      for (const tr of RAILWAY_TRACKS) {
        ctx.beginPath();
        tr.points.forEach(([rx, rz], idx) => {
          if (idx === 0) ctx.moveTo(toX(rx), toY(rz));
          else ctx.lineTo(toX(rx), toY(rz));
        });
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // External Local Roads (Potheri Village & West Potheri)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const er of EXTERNAL_ROADS) {
        ctx.strokeStyle = '#5a6370';
        ctx.lineWidth = Math.max(2, er.width * SCALE);
        ctx.beginPath();
        er.points.forEach(([rx, rz], idx) => {
          if (idx === 0) ctx.moveTo(toX(rx), toY(rz));
          else ctx.lineTo(toX(rx), toY(rz));
        });
        ctx.stroke();
      }

      // 6-Lane Divided GST Road / NH32 (Orange dual carriageway)
      for (const cw of GST_CARRIAGEWAYS) {
        ctx.strokeStyle = '#e07a52';
        ctx.lineWidth = Math.max(3, cw.width * SCALE);
        ctx.beginPath();
        cw.points.forEach(([rx, rz], idx) => {
          if (idx === 0) ctx.moveTo(toX(rx), toY(rz));
          else ctx.lineTo(toX(rx), toY(rz));
        });
        ctx.stroke();
      }

      // External Surroundings Buildings
      for (const eb of EXTERNAL_BUILDINGS) {
        if (Math.hypot(eb.x - px, eb.z - pz) > 250) continue;
        drawOrientedBox(eb.x, eb.z, eb.width, eb.depth, eb.rotY, '#475569');
      }

      // True arbitrary-angle WGS84 road network
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const rc of ROAD_CENTRELINES) {
        ctx.strokeStyle = '#4b525e';
        ctx.lineWidth = Math.max(2, rc.width * SCALE);
        ctx.beginPath();
        rc.points.forEach(([rx, rz], idx) => {
          if (idx === 0) ctx.moveTo(toX(rx), toY(rz));
          else ctx.lineTo(toX(rx), toY(rz));
        });
        ctx.stroke();
      }

      // Roundabouts
      for (const rb of ROUNDABOUTS) {
        ctx.beginPath();
        ctx.arc(toX(rb.x), toY(rb.z), rb.outerR * SCALE, 0, Math.PI * 2);
        ctx.fillStyle = '#4b525e';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(toX(rb.x), toY(rb.z), rb.innerR * SCALE, 0, Math.PI * 2);
        ctx.fillStyle = '#2d4f28';
        ctx.fill();
      }

      // NHAI Pedestrian Overbridge across 6-lane NH32 + Station/Gate-4 pedestrian walkways
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.4;
      for (const poly of [
        [...PEDESTRIAN_OVERBRIDGE.stationAccessPath, PEDESTRIAN_OVERBRIDGE.nwDeckWorld],
        [PEDESTRIAN_OVERBRIDGE.seDeckWorld, ...PEDESTRIAN_OVERBRIDGE.gate4AccessPath],
      ]) {
        ctx.beginPath();
        poly.forEach(([wx, wz], idx) => {
          if (idx === 0) ctx.moveTo(toX(wx), toY(wz));
          else ctx.lineTo(toX(wx), toY(wz));
        });
        ctx.stroke();
      }
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(toX(PEDESTRIAN_OVERBRIDGE.nwDeckWorld[0]), toY(PEDESTRIAN_OVERBRIDGE.nwDeckWorld[1]));
      ctx.lineTo(toX(PEDESTRIAN_OVERBRIDGE.seDeckWorld[0]), toY(PEDESTRIAN_OVERBRIDGE.seDeckWorld[1]));
      ctx.stroke();

      // Verified short SRM entrance frontage walls
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2;
      for (const seg of CAMPUS_WALL_SEGMENTS) {
        ctx.beginPath();
        seg.forEach(([wx, wz], idx) => {
          if (idx === 0) ctx.moveTo(toX(wx), toY(wz));
          else ctx.lineTo(toX(wx), toY(wz));
        });
        ctx.stroke();
      }

      // Rotated building polygon footprints (1:1 identical to 3D world!)
      for (const b of BUILDINGS) {
        if (Math.hypot(b.position[0] - px, b.position[2] - pz) > 210) continue;
        drawPoly(b.worldFootprint, b.color, 'rgba(11,18,32,0.75)');
      }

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

      ctx.fillStyle = 'rgba(11,18,32,0.84)';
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
