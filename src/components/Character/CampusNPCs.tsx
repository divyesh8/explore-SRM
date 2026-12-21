import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILDINGS, localToWorldXZ } from '../../data/campusMap';
import { playerState, registerInteractable, type AnimState } from '../../game/GameManager';
import { releaseLock } from '../../hooks/useGameInput';
import {
  CLOTH_COLORS,
  DEFAULT_FEMALE,
  DEFAULT_MALE,
  HAIR_COLORS,
  PANTS_COLORS,
  SKIN_TONES,
  useGameStore,
  type CharacterConfig,
} from '../../store/gameStore';
import { HumanModel } from './HumanModel';

interface NPCDef {
  id: string;
  name: string;
  role: string;
  config: CharacterConfig;
  waypoints: [number, number][];
  speed?: number;
  facing?: number;
  lines: string[];
}

function bPt(id: string, lx: number, lz: number): [number, number] {
  const b = BUILDINGS.find((s) => s.id === id);
  if (!b) return [0, 0];
  return localToWorldXZ(b.position[0], b.position[2], b.rotY, lx, lz);
}

function bRot(id: string, off = 0): number {
  const b = BUILDINGS.find((s) => s.id === id);
  return (b?.rotY ?? 0) + off;
}

const NPCS: NPCDef[] = [
  {
    id: 'npc-arjun',
    name: 'Arjun Krishnan',
    role: '3rd Year CSE • Arch Gate Orientation Guide',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[3], hairStyle: 'side', topStyle: 'shirt', shirtColor: CLOTH_COLORS[2], glasses: 'wayfarer' },
    waypoints: [bPt('main-arch-gate', 12, -7.2)],
    facing: bRot('main-arch-gate', Math.PI / 2),
    lines: [
      'Welcome through the Pink-and-White SRM Main Arch Gate! Directly behind us across diagonal GST Road is Potheri Suburban Railway Station.',
      'Follow College Road ahead past Hi-Tech Block, Main Block, and CRC (G+8) straight to the Clock Tower Roundabout, Java Food Court, and Vendhar Square!',
      'Press M for the WGS84 Campus Map, or toggle Alignment Debug & Top-Down View in Settings to inspect the campus layout!',
    ],
  },
  {
    id: 'npc-ananya',
    name: 'Ananya Sundaram',
    role: 'B.Arch Studio • Annexure I',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[2], hairStyle: 'curlyLong', topStyle: 'oversized', shirtColor: CLOTH_COLORS[7], neckAccessory: 'headphones' },
    waypoints: [bPt('vendhar-square', -8, 15.0), bPt('vendhar-square', 8, 15.0)],
    speed: 2.0,
    lines: [
      'Vendhar Square here is our hangout & commercial food plaza, while Java Green Food Court sits just across from the Clock Tower!',
      'Our three separate Architecture, B.Arch A, and B.Arch B studio blocks are up north in Annexure I past BEL and MBA.',
    ],
  },
  {
    id: 'npc-karthik',
    name: 'Karthik Meyyappan',
    role: 'Final Year ECE • Annexure II',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[4], hairStyle: 'short', facialDetail: 'stubble', topStyle: 'hoodie', shirtColor: CLOTH_COLORS[4], bottomStyle: 'joggers' },
    waypoints: [bPt('university-building', 0, 23.5)],
    facing: bRot('university-building', 0),
    lines: [
      'This is the G+15 University Building (4.66 lakh sq. ft., Plus Code R2FR+CRC)! Step inside for the Ground Floor Canteen and 5th & 8th floor food directory.',
      'A short walk (~65 m) east along this avenue is our standalone glazed SRM Central Library (R2FR+CXX).',
    ],
  },
  {
    id: 'npc-divya',
    name: 'Divya Narayanan',
    role: '2nd Year Bioengineering • Java Regular',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[1], hairStyle: 'ponytail', topStyle: 'tshirt', shirtColor: CLOTH_COLORS[10], glasses: 'roundWire' },
    waypoints: [bPt('java-food-court', 0, 14.5)],
    facing: bRot('java-food-court', 0),
    lines: [
      'Java Green Food Court right beside the Clock Tower is the heartbeat of campus between lectures!',
      'Try walking into the multi-stall courtyard, sitting at the benches, or checking the stall menu.',
    ],
  },
  {
    id: 'npc-rohan',
    name: 'Rohan Sharma',
    role: 'Robotics Lead • SRM Tech Park I',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[2], hairStyle: 'curlyCrop', topStyle: 'sweatshirt', shirtColor: CLOTH_COLORS[1], neckAccessory: 'headphones' },
    waypoints: [bPt('tech-park', 0, 22.8)],
    facing: bRot('tech-park', 0),
    lines: [
      'Here is the yellow-and-blue G+15 SRM Tech Park I with its pink horizontal bands and Ground Floor Tech Park Canteen — and across the concourse is the separate orange G+15 Tech Park II!',
      'Head east down the concourse to see Dr. T. P. Ganesan Auditorium with its sweeping front ramps and Mini Halls I & II.',
    ],
  },
  {
    id: 'npc-meera',
    name: 'Meera Rajagopal',
    role: 'Aerospace Club • Main Campus Hangars',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[3], hairStyle: 'bun', facialDetail: 'bindi', topStyle: 'shirt', shirtColor: CLOTH_COLORS[11], footwearStyle: 'sandals' },
    waypoints: [bPt('aerospace-hangar', 0, 14.8)],
    facing: bRot('aerospace-hangar', 0),
    lines: [
      'Along this Main Campus workshop road we have Mechanical A–E, Automobile Block, Structural Testing Lab, and both wide-span G+1 Hangars!',
      'Step right through the open sliding doors behind me into the Aerospace Hangar to see the trainer aircraft!',
    ],
  },
  {
    id: 'npc-vikram',
    name: 'Vikram Aditya',
    role: '1st Year Mechanical • Paari Hostel',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[5], hairStyle: 'buzz', topStyle: 'tshirt', shirtColor: CLOTH_COLORS[5], bottomStyle: 'shorts', footwearStyle: 'sports' },
    waypoints: [bPt('kaari-hostel', -10, 10.8), bPt('oori-hostel', 10, 10.8)],
    speed: 2.1,
    lines: [
      'This western residential cluster near the Arch Gate houses Paari, Kaari, Oori, and Adhiyaman — all G+9 men’s hostels with our central West Hostel Mess.',
      'To the east sit the Meenakshi women’s hostel cluster, and beyond Tech Park you’ll find Sannasi A/B/C, Began, Nelson Mandela, and Kopperundevi M-Block (G+15).',
    ],
  },
  {
    id: 'npc-sneha',
    name: 'Sneha Menon',
    role: 'MBBS Intern • SRM Global Hospitals',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[0], hairStyle: 'bob', hairColor: HAIR_COLORS[2], topStyle: 'shirt', shirtColor: CLOTH_COLORS[0], pantsColor: PANTS_COLORS[3] },
    waypoints: [bPt('srm-global-hospitals', 0, 19.5)],
    facing: bRot('srm-global-hospitals', 0),
    lines: [
      'Welcome to the Eastern Medical Precinct along Mahatma Gandhi Road! Here are SRM Global Hospitals, SRM Medical College Hospital (R2CX+777), and Dental College.',
      'Just northwest along the avenue are the Sports Ground and the Dr. T. R. Paarivendhar Aquatic Complex.',
    ],
  },
];

function NPCActor({ npc }: { npc: NPCDef }) {
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(npc.waypoints[0][0], 0.06, npc.waypoints[0][1]));
  const wpIdx = useRef(0);
  const yawRef = useRef(npc.facing ?? 0);
  const [anim, setAnim] = useState<AnimState>(npc.waypoints.length > 1 ? 'walk' : 'idle');
  const [visible, setVisible] = useState(true);
  const visTimer = useRef(0);

  const interactPos = useMemo(() => new THREE.Vector3(npc.waypoints[0][0], 1.0, npc.waypoints[0][1]), [npc.waypoints]);

  useEffect(() => {
    return registerInteractable({
      id: npc.id,
      position: interactPos,
      radius: 2.9,
      label: `Talk to ${npc.name}`,
      onInteract: () => {
        releaseLock();
        const st = useGameStore.getState();
        st.recordNpcTalk(npc.id);
        st.setDialogue({
          npcName: npc.name,
          role: npc.role,
          lines: npc.lines,
          index: 0,
        });
      },
    });
  }, [npc, interactPos]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const p = posRef.current;
    const distToPlayer = Math.hypot(playerState.position.x - p.x, playerState.position.z - p.z);

    visTimer.current += dt;
    if (visTimer.current > 0.35) {
      visTimer.current = 0;
      const show = distToPlayer < 190;
      if (show !== visible) setVisible(show);
    }
    if (!visible) return;

    const st = useGameStore.getState();
    const isTalkingToMe = st.dialogue?.npcName === npc.name;

    if (isTalkingToMe || distToPlayer < 3.2) {
      const dx = playerState.position.x - p.x;
      const dz = playerState.position.z - p.z;
      yawRef.current = Math.atan2(-dx, -dz);
      const desiredAnim: AnimState = isTalkingToMe ? 'talk' : 'wave';
      if (anim !== desiredAnim) setAnim(desiredAnim);
    } else if (npc.waypoints.length > 1) {
      const nextIdx = (wpIdx.current + 1) % npc.waypoints.length;
      const [tx, tz] = npc.waypoints[nextIdx];
      const dx = tx - p.x;
      const dz = tz - p.z;
      const d = Math.hypot(dx, dz);
      const spd = npc.speed ?? 2.0;
      if (d < 0.4) {
        wpIdx.current = nextIdx;
      } else {
        p.x += (dx / d) * spd * dt;
        p.z += (dz / d) * spd * dt;
        yawRef.current = Math.atan2(-dx, -dz);
      }
      if (anim !== 'walk') setAnim('walk');
    } else {
      yawRef.current = npc.facing ?? 0;
      if (anim !== 'idle') setAnim('idle');
    }

    interactPos.set(p.x, 1.0, p.z);
    if (groupRef.current) {
      groupRef.current.position.copy(p);
      groupRef.current.rotation.y = yawRef.current;
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[npc.waypoints[0][0], 0.06, npc.waypoints[0][1]]} rotation={[0, npc.facing ?? 0, 0]}>
      <HumanModel config={npc.config} driver="custom" customAnim={anim} customSpeed={npc.speed ?? 2.1} />
    </group>
  );
}

export function CampusNPCs() {
  return (
    <group>
      {NPCS.map((n) => (
        <NPCActor key={n.id} npc={n} />
      ))}
    </group>
  );
}
