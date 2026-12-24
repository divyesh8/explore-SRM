import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROAD_CENTRELINES } from '../../data/campusMap';
import { useGameStore } from '../../store/gameStore';

interface TrafficVehicleDef {
  id: string;
  kind: 'bus' | 'car' | 'auto';
  roadId: string;
  speed: number;
  startFrac: number;
  direction: 1 | -1;
  color: string;
  laneOffset: number;
}

const VEHICLES: TrafficVehicleDef[] = [
  // White-and-Blue SRM Campus Shuttle Buses on real OSM bus routes (Indian left-hand lane offset!)
  { id: 'bus-central-1', kind: 'bus', roadId: 'main-central-avenue', speed: 8.5, startFrac: 0.12, direction: 1, color: '#eef3f9', laneOffset: 3.1 },
  { id: 'bus-central-2', kind: 'bus', roadId: 'main-central-avenue', speed: 8.0, startFrac: 0.68, direction: -1, color: '#eef3f9', laneOffset: 3.1 },
  { id: 'bus-audi-1', kind: 'bus', roadId: 'srm-auditorium-road', speed: 7.8, startFrac: 0.35, direction: 1, color: '#f2c12e', laneOffset: 2.8 },
  { id: 'bus-pf-1', kind: 'bus', roadId: 'pf-hostel-road', speed: 8.4, startFrac: 0.25, direction: 1, color: '#eef3f9', laneOffset: 2.9 },

  // Campus Cars & Faculty Sedans
  { id: 'car-gst-1', kind: 'car', roadId: 'gst-highway', speed: 15.0, startFrac: 0.15, direction: 1, color: '#e5e7eb', laneOffset: 4.2 },
  { id: 'car-gst-2', kind: 'car', roadId: 'gst-highway', speed: 14.2, startFrac: 0.72, direction: -1, color: '#1e3a5f', laneOffset: 4.2 },
  { id: 'car-lake-1', kind: 'car', roadId: 'west-lake-road', speed: 7.5, startFrac: 0.42, direction: 1, color: '#8f2c34', laneOffset: 2.4 },
  { id: 'car-potheri-1', kind: 'car', roadId: 'potheri-lake-perimeter-road', speed: 8.2, startFrac: 0.55, direction: -1, color: '#cbd5e1', laneOffset: 2.4 },

  // Tamil Nadu Yellow-and-Black Auto-Rickshaws
  { id: 'auto-gst-1', kind: 'auto', roadId: 'gst-highway', speed: 10.5, startFrac: 0.44, direction: 1, color: '#eab308', laneOffset: 5.5 },
  { id: 'auto-ub-1', kind: 'auto', roadId: 'ub-hostels-ns-avenue', speed: 6.8, startFrac: 0.60, direction: -1, color: '#eab308', laneOffset: 2.2 },
];

interface PolyPath {
  pts: [number, number][];
  cumLen: number[];
  totalLen: number;
}

function buildPath(roadId: string): PolyPath | null {
  const rd = ROAD_CENTRELINES.find((r) => r.id === roadId);
  if (!rd || rd.points.length < 2) return null;
  const cumLen = [0];
  let acc = 0;
  for (let i = 1; i < rd.points.length; i++) {
    acc += Math.hypot(rd.points[i][0] - rd.points[i - 1][0], rd.points[i][1] - rd.points[i - 1][1]);
    cumLen.push(acc);
  }
  return { pts: rd.points, cumLen, totalLen: acc };
}

function samplePath(path: PolyPath, dist: number, laneOffset: number, forward: boolean) {
  const d = Math.max(0, Math.min(path.totalLen - 0.01, dist));
  let seg = 0;
  for (let i = 0; i < path.cumLen.length - 1; i++) {
    if (d <= path.cumLen[i + 1]) {
      seg = i;
      break;
    }
  }
  const s0 = path.cumLen[seg];
  const s1 = path.cumLen[seg + 1];
  const t = (d - s0) / Math.max(0.001, s1 - s0);
  const [x0, z0] = path.pts[seg];
  const [x1, z1] = path.pts[seg + 1];
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz) || 1;
  const ux = (dx / len) * (forward ? 1 : -1);
  const uz = (dz / len) * (forward ? 1 : -1);
  // Indian left-hand traffic offset: left normal of travel direction (ux, uz) is (uz, -ux)
  const lx = uz;
  const lz = -ux;
  return {
    x: x0 + dx * t + lx * laneOffset,
    z: z0 + dz * t + lz * laneOffset,
    yaw: Math.atan2(ux, uz),
  };
}

function VehicleMesh({ v, path }: { v: TrafficVehicleDef; path: PolyPath }) {
  const ref = useRef<THREE.Group>(null);
  const stateRef = useRef({
    dist: v.startFrac * path.totalLen,
    dir: v.direction,
  });

  useFrame((_, rawDt) => {
    const st = useGameStore.getState();
    if (st.paused || !ref.current) return;
    const dt = Math.min(rawDt, 0.05);
    const s = stateRef.current;
    s.dist += s.dir * v.speed * dt;
    if (s.dist >= path.totalLen - 10) {
      s.dist = path.totalLen - 10;
      s.dir = -1;
    } else if (s.dist <= 10) {
      s.dist = 10;
      s.dir = 1;
    }
    const pose = samplePath(path, s.dist, v.laneOffset, s.dir === 1);
    ref.current.position.set(pose.x, 0.12, pose.z);
    ref.current.rotation.y = pose.yaw;
  });

  if (v.kind === 'bus') {
    return (
      <group ref={ref}>
        {/* SRM Shuttle Bus Body (local +Z is forward!) */}
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[2.5, 2.35, 9.2]} />
          <meshStandardMaterial color={v.color} roughness={0.45} metalness={0.15} />
        </mesh>
        {/* Iconic SRM Blue livery band */}
        <mesh position={[0, 1.25, 0]}>
          <boxGeometry args={[2.54, 0.42, 9.24]} />
          <meshStandardMaterial color="#143b78" roughness={0.4} />
        </mesh>
        {/* Tinted passenger window strip */}
        <mesh position={[0, 1.98, 0.1]}>
          <boxGeometry args={[2.53, 0.78, 8.4]} />
          <meshStandardMaterial color="#1b2c40" roughness={0.15} metalness={0.65} />
        </mesh>
        {/* Front windshield & headlights */}
        <mesh position={[0, 1.95, 4.62]}>
          <boxGeometry args={[2.2, 0.95, 0.06]} />
          <meshStandardMaterial color="#1b2c40" roughness={0.15} metalness={0.7} />
        </mesh>
        <mesh position={[-0.85, 0.78, 4.63]}>
          <boxGeometry args={[0.35, 0.22, 0.06]} />
          <meshStandardMaterial color="#fff7d6" emissive="#ffda7a" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0.85, 0.78, 4.63]}>
          <boxGeometry args={[0.35, 0.22, 0.06]} />
          <meshStandardMaterial color="#fff7d6" emissive="#ffda7a" emissiveIntensity={1.2} />
        </mesh>
        {/* 4 Wheels */}
        {[-1.22, 1.22].map((wx) =>
          [-2.8, 2.8].map((wz) => (
            <mesh key={`${wx}-${wz}`} position={[wx, 0.46, wz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.46, 0.46, 0.28, 10]} />
              <meshStandardMaterial color="#1f2329" roughness={0.85} />
            </mesh>
          )),
        )}
      </group>
    );
  }

  if (v.kind === 'auto') {
    return (
      <group ref={ref}>
        {/* Tamil Nadu Yellow-and-Black Auto-Rickshaw */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.35, 0.78, 2.55]} />
          <meshStandardMaterial color="#eab308" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.28, -0.15]} castShadow>
          <boxGeometry args={[1.32, 0.72, 1.95]} />
          <meshStandardMaterial color="#1f2329" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.12, 1.05]}>
          <boxGeometry args={[1.05, 0.52, 0.06]} />
          <meshStandardMaterial color="#23374d" roughness={0.2} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.55, 1.3]}>
          <boxGeometry args={[0.24, 0.2, 0.06]} />
          <meshStandardMaterial color="#fff4c4" emissive="#ffdd77" emissiveIntensity={1.2} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={ref}>
      {/* Campus Sedan Car */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[1.82, 0.68, 4.35]} />
        <meshStandardMaterial color={v.color} roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 1.15, -0.2]} castShadow>
        <boxGeometry args={[1.56, 0.52, 2.25]} />
        <meshStandardMaterial color="#223244" roughness={0.18} metalness={0.68} />
      </mesh>
      <mesh position={[-0.64, 0.62, 2.19]}>
        <boxGeometry args={[0.3, 0.16, 0.05]} />
        <meshStandardMaterial color="#fff7d6" emissive="#ffda7a" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0.64, 0.62, 2.19]}>
        <boxGeometry args={[0.3, 0.16, 0.05]} />
        <meshStandardMaterial color="#fff7d6" emissive="#ffda7a" emissiveIntensity={1.1} />
      </mesh>
      {[-0.88, 0.88].map((wx) =>
        [-1.32, 1.32].map((wz) => (
          <mesh key={`${wx}-${wz}`} position={[wx, 0.34, wz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.34, 0.34, 0.22, 10]} />
            <meshStandardMaterial color="#1f2329" roughness={0.85} />
          </mesh>
        )),
      )}
    </group>
  );
}

export function CampusTraffic() {
  const graphics = useGameStore((s) => s.settings.graphics);
  const paths = useMemo(() => {
    const map = new Map<string, PolyPath>();
    for (const v of VEHICLES) {
      if (!map.has(v.roadId)) {
        const p = buildPath(v.roadId);
        if (p) map.set(v.roadId, p);
      }
    }
    return map;
  }, []);

  const activeVehicles = graphics === 'low' ? VEHICLES.slice(0, 5) : VEHICLES;

  return (
    <group>
      {activeVehicles.map((v) => {
        const p = paths.get(v.roadId);
        if (!p) return null;
        return <VehicleMesh key={v.id} v={v} path={p} />;
      })}
    </group>
  );
}
