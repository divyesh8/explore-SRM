import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROAD_CENTRELINES } from '../../data/campusMap';
import { highwayPoint } from '../../data/external/highways';
import { RAILWAY_ALONG_MAX, RAILWAY_ALONG_MIN, RAILWAY_ROT_Y, railPoint } from '../../data/external/railways';
import { useGameStore } from '../../store/gameStore';

interface TrafficVehicleDef {
  id: string;
  kind: 'bus' | 'car' | 'auto' | 'truck';
  roadId: string;
  speed: number;
  startFrac: number;
  direction: 1 | -1;
  color: string;
  laneOffset: number;
}

const CAMPUS_VEHICLES: TrafficVehicleDef[] = [
  // Internal Campus SRM Shuttle Buses & Vehicles on real OSM internal roads
  { id: 'bus-central-1', kind: 'bus', roadId: 'main-central-avenue', speed: 8.5, startFrac: 0.12, direction: 1, color: '#eef3f9', laneOffset: 3.1 },
  { id: 'bus-central-2', kind: 'bus', roadId: 'main-central-avenue', speed: 8.0, startFrac: 0.68, direction: -1, color: '#eef3f9', laneOffset: 3.1 },
  { id: 'bus-audi-1', kind: 'bus', roadId: 'srm-auditorium-road', speed: 7.8, startFrac: 0.35, direction: 1, color: '#f2c12e', laneOffset: 2.8 },
  { id: 'bus-pf-1', kind: 'bus', roadId: 'pf-hostel-road', speed: 8.4, startFrac: 0.25, direction: 1, color: '#eef3f9', laneOffset: 2.9 },
  { id: 'car-lake-1', kind: 'car', roadId: 'west-lake-road', speed: 7.5, startFrac: 0.42, direction: 1, color: '#8f2c34', laneOffset: 2.4 },
  { id: 'car-potheri-1', kind: 'car', roadId: 'potheri-lake-perimeter-road', speed: 8.2, startFrac: 0.55, direction: -1, color: '#cbd5e1', laneOffset: 2.4 },
  { id: 'auto-service-1', kind: 'auto', roadId: 'nh-service-road', speed: 8.2, startFrac: 0.36, direction: 1, color: '#eab308', laneOffset: 2.0 },
  { id: 'auto-ub-1', kind: 'auto', roadId: 'ub-hostels-ns-avenue', speed: 6.8, startFrac: 0.60, direction: -1, color: '#eab308', laneOffset: 2.2 },
];

interface HighwayVehicleDef {
  id: string;
  kind: 'bus' | 'truck' | 'car' | 'auto';
  direction: 1 | -1; // +1 = NE-bound Chennai (NW carriageway), -1 = SW-bound Chengalpattu (SE carriageway)
  laneCrossM: number;
  speed: number;
  startAlong: number;
  color: string;
}

/** Bi-Directional Multi-Lane Traffic flowing along 6-lane Divided GST Road (NH32) right beneath the Pedestrian Overbridge! */
const NH32_VEHICLES: HighwayVehicleDef[] = [
  // NE-Bound Carriageway (NW of median: lanes at -3.8m, -7.2m, -10.5m)
  { id: 'nh-ne-bus1', kind: 'bus', direction: 1, laneCrossM: -7.2, speed: 17.5, startAlong: -220, color: '#e6eef7' },
  { id: 'nh-ne-trk1', kind: 'truck', direction: 1, laneCrossM: -10.4, speed: 15.0, startAlong: -60, color: '#b45309' },
  { id: 'nh-ne-car1', kind: 'car', direction: 1, laneCrossM: -3.8, speed: 22.0, startAlong: 90, color: '#f1f5f9' },
  { id: 'nh-ne-car2', kind: 'car', direction: 1, laneCrossM: -7.2, speed: 20.5, startAlong: 340, color: '#1e3a5f' },
  { id: 'nh-ne-bus2', kind: 'bus', direction: 1, laneCrossM: -10.4, speed: 16.8, startAlong: 580, color: '#facc15' },

  // SW-Bound Carriageway (SE of median: lanes at +3.8m, +7.2m, +10.5m)
  { id: 'nh-sw-bus1', kind: 'bus', direction: -1, laneCrossM: 7.2, speed: 17.2, startAlong: 240, color: '#dbeafe' },
  { id: 'nh-sw-trk1', kind: 'truck', direction: -1, laneCrossM: 10.4, speed: 14.8, startAlong: 480, color: '#155e75' },
  { id: 'nh-sw-car1', kind: 'car', direction: -1, laneCrossM: 3.8, speed: 21.8, startAlong: 110, color: '#991b1b' },
  { id: 'nh-sw-car2', kind: 'car', direction: -1, laneCrossM: 7.2, speed: 19.6, startAlong: -160, color: '#e2e8f0' },
  { id: 'nh-sw-auto1', kind: 'auto', direction: -1, laneCrossM: 10.6, speed: 12.8, startAlong: -40, color: '#eab308' },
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
  const lx = uz;
  const lz = -ux;
  return {
    x: x0 + dx * t + lx * laneOffset,
    z: z0 + dz * t + lz * laneOffset,
    yaw: Math.atan2(ux, uz),
  };
}

function VehicleBody({ kind, color }: { kind: 'bus' | 'car' | 'auto' | 'truck'; color: string }) {
  if (kind === 'bus') {
    return (
      <>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[2.5, 2.35, 9.2]} />
          <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} />
        </mesh>
        <mesh position={[0, 1.25, 0]}>
          <boxGeometry args={[2.54, 0.42, 9.24]} />
          <meshStandardMaterial color="#143b78" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.98, 0.1]}>
          <boxGeometry args={[2.53, 0.78, 8.4]} />
          <meshStandardMaterial color="#1b2c40" roughness={0.15} metalness={0.65} />
        </mesh>
        <mesh position={[0, 1.95, 4.62]}>
          <boxGeometry args={[2.2, 0.95, 0.06]} />
          <meshStandardMaterial color="#1b2c40" roughness={0.15} metalness={0.7} />
        </mesh>
        {[-0.85, 0.85].map((hx) => (
          <mesh key={hx} position={[hx, 0.78, 4.63]}>
            <boxGeometry args={[0.35, 0.22, 0.06]} />
            <meshStandardMaterial color="#fff7d6" emissive="#ffda7a" emissiveIntensity={1.2} />
          </mesh>
        ))}
        {[-1.22, 1.22].map((wx) =>
          [-2.8, 2.8].map((wz) => (
            <mesh key={`${wx}-${wz}`} position={[wx, 0.46, wz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.46, 0.46, 0.28, 10]} />
              <meshStandardMaterial color="#1f2329" roughness={0.85} />
            </mesh>
          )),
        )}
      </>
    );
  }
  if (kind === 'truck') {
    return (
      <>
        {/* Indian Highway Cargo Truck Cab + Tarpaulin Cargo Box (3.55m tall -> safely clears 6.2m FOB!) */}
        <mesh position={[0, 1.45, 2.75]} castShadow>
          <boxGeometry args={[2.45, 2.0, 2.2]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.85, 3.88]}>
          <boxGeometry args={[2.1, 0.78, 0.06]} />
          <meshStandardMaterial color="#1f2f42" roughness={0.18} metalness={0.65} />
        </mesh>
        <mesh position={[0, 1.95, -1.35]} castShadow>
          <boxGeometry args={[2.52, 2.75, 5.8]} />
          <meshStandardMaterial color="#3b5169" roughness={0.82} />
        </mesh>
        {[-1.24, 1.24].map((wx) =>
          [-3.1, -1.4, 2.6].map((wz) => (
            <mesh key={`${wx}-${wz}`} position={[wx, 0.5, wz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.5, 0.5, 0.3, 10]} />
              <meshStandardMaterial color="#1f2329" roughness={0.85} />
            </mesh>
          )),
        )}
      </>
    );
  }
  if (kind === 'auto') {
    return (
      <>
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
      </>
    );
  }
  return (
    <>
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[1.82, 0.68, 4.35]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 1.15, -0.2]} castShadow>
        <boxGeometry args={[1.56, 0.52, 2.25]} />
        <meshStandardMaterial color="#223244" roughness={0.18} metalness={0.68} />
      </mesh>
      {[-0.88, 0.88].map((wx) =>
        [-1.32, 1.32].map((wz) => (
          <mesh key={`${wx}-${wz}`} position={[wx, 0.34, wz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.34, 0.34, 0.22, 10]} />
            <meshStandardMaterial color="#1f2329" roughness={0.85} />
          </mesh>
        )),
      )}
    </>
  );
}

function CampusVehicleMesh({ v, path }: { v: TrafficVehicleDef; path: PolyPath }) {
  const ref = useRef<THREE.Group>(null);
  const stateRef = useRef({ dist: v.startFrac * path.totalLen, dir: v.direction });

  useFrame((_, rawDt) => {
    if (useGameStore.getState().paused || !ref.current) return;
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

  return (
    <group ref={ref}>
      <VehicleBody kind={v.kind} color={v.color} />
    </group>
  );
}

function HighwayVehicleMesh({ v }: { v: HighwayVehicleDef }) {
  const ref = useRef<THREE.Group>(null);
  const alongRef = useRef(v.startAlong);
  // Local +Z of VehicleBody points forward! On highway: NE direction has yaw = atan2(sin(34.6°), -cos(34.6°)) = PI - 34.6° = 2.5377 rad
  const yaw = useMemo(() => {
    const rad = (34.6 * Math.PI) / 180;
    const ux = Math.sin(rad) * v.direction;
    const uz = -Math.cos(rad) * v.direction;
    return Math.atan2(ux, uz);
  }, [v.direction]);

  useFrame((_, rawDt) => {
    if (useGameStore.getState().paused || !ref.current) return;
    const dt = Math.min(rawDt, 0.05);
    alongRef.current += v.direction * v.speed * dt;
    if (alongRef.current > RAILWAY_ALONG_MAX - 25) alongRef.current = RAILWAY_ALONG_MIN + 25;
    if (alongRef.current < RAILWAY_ALONG_MIN + 25) alongRef.current = RAILWAY_ALONG_MAX - 25;
    const [x, z] = highwayPoint(alongRef.current, v.laneCrossM);
    ref.current.position.set(x, 0.1, z);
    ref.current.rotation.y = yaw;
  });

  return (
    <group ref={ref}>
      <VehicleBody kind={v.kind} color={v.color} />
    </group>
  );
}

/** Animated 4-Car Southern Railway Chennai Suburban Blue-and-Silver EMU Electric Train gliding through Potheri Station! */
function ChennaiSuburbanEMU({ trackOffset, direction, startAlong }: { trackOffset: number; direction: 1 | -1; startAlong: number }) {
  const ref = useRef<THREE.Group>(null);
  const stateRef = useRef({ along: startAlong, pauseTimer: 0 });
  const yaw = RAILWAY_ROT_Y + (direction === -1 ? Math.PI : 0);

  useFrame((_, rawDt) => {
    if (useGameStore.getState().paused || !ref.current) return;
    const dt = Math.min(rawDt, 0.05);
    const st = stateRef.current;
    // Brief realistic suburban halt at Potheri Station platform (along ≈ 0)!
    if (st.pauseTimer > 0) {
      st.pauseTimer -= dt;
    } else {
      const distStation = Math.abs(st.along);
      const speed = distStation < 70 ? Math.max(4.5, (distStation / 70) * 19.0) : 21.0;
      const prev = st.along;
      st.along += direction * speed * dt;
      if ((prev < 0 && st.along >= 0) || (prev > 0 && st.along <= 0)) {
        st.along = 0;
        st.pauseTimer = 6.5;
      }
      if (st.along > RAILWAY_ALONG_MAX - 60) st.along = RAILWAY_ALONG_MIN + 60;
      if (st.along < RAILWAY_ALONG_MIN + 60) st.along = RAILWAY_ALONG_MAX - 60;
    }
    const [x, z] = railPoint(st.along, trackOffset);
    ref.current.position.set(x, 0.34, z);
    ref.current.rotation.y = yaw;
  });

  return (
    <group ref={ref}>
      {[-31.5, -10.5, 10.5, 31.5].map((cx, ci) => (
        <group key={ci} position={[cx, 0, 0]}>
          {/* Indian Broad-Gauge EMU Coach (19.6m long × 3.2m wide × 3.6m tall) */}
          <mesh position={[0, 2.0, 0]} castShadow>
            <boxGeometry args={[19.6, 3.25, 3.15]} />
            <meshStandardMaterial color="#e6ecf2" roughness={0.42} metalness={0.22} />
          </mesh>
          {/* Southern Railway Blue & Yellow Livery Bands */}
          <mesh position={[0, 1.35, 0]}>
            <boxGeometry args={[19.64, 0.78, 3.19]} />
            <meshStandardMaterial color="#15498c" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.92, 0]}>
            <boxGeometry args={[19.65, 0.16, 3.2]} />
            <meshStandardMaterial color="#eab308" roughness={0.45} />
          </mesh>
          {/* Dark commuter windows */}
          <mesh position={[0, 2.42, 0]}>
            <boxGeometry args={[18.2, 0.92, 3.18]} />
            <meshStandardMaterial color="#1c2a3a" roughness={0.18} metalness={0.68} />
          </mesh>
          {/* Pantograph reaching up to 25 kV OHE contact wire on motor coach */}
          {ci === 1 && (
            <mesh position={[0, 4.45, 0]}>
              <boxGeometry args={[1.4, 1.65, 1.2]} />
              <meshStandardMaterial color="#4a5568" roughness={0.4} metalness={0.75} wireframe />
            </mesh>
          )}
          {/* Headlight on leading cab */}
          {ci === 3 && (
            <mesh position={[9.84, 2.25, 0]}>
              <boxGeometry args={[0.08, 0.48, 0.55]} />
              <meshStandardMaterial color="#fff8d6" emissive="#ffe588" emissiveIntensity={2.0} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function CampusTraffic() {
  const graphics = useGameStore((s) => s.settings.graphics);
  const paths = useMemo(() => {
    const map = new Map<string, PolyPath>();
    for (const v of CAMPUS_VEHICLES) {
      if (!map.has(v.roadId)) {
        const p = buildPath(v.roadId);
        if (p) map.set(v.roadId, p);
      }
    }
    return map;
  }, []);

  const activeCampus = graphics === 'low' ? CAMPUS_VEHICLES.slice(0, 4) : CAMPUS_VEHICLES;
  const activeHighway = graphics === 'low' ? NH32_VEHICLES.slice(0, 6) : NH32_VEHICLES;

  return (
    <group>
      {activeCampus.map((v) => {
        const p = paths.get(v.roadId);
        if (!p) return null;
        return <CampusVehicleMesh key={v.id} v={v} path={p} />;
      })}
      {activeHighway.map((v) => (
        <HighwayVehicleMesh key={v.id} v={v} />
      ))}
      {/* Chennai Beach <-> Chengalpattu Suburban Electric Trains gliding through Potheri Station! */}
      <ChennaiSuburbanEMU trackOffset={-7.4} direction={1} startAlong={-240} />
      {graphics !== 'low' && <ChennaiSuburbanEMU trackOffset={4.4} direction={-1} startAlong={380} />}
    </group>
  );
}
