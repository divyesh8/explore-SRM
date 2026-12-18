import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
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

const NPCS: NPCDef[] = [
  {
    id: 'npc-arjun',
    name: 'Arjun Krishnan',
    role: '3rd Year B.Tech CSE • Orientation Volunteer',
    config: {
      ...DEFAULT_MALE,
      skin: SKIN_TONES[3],
      hairStyle: 'side',
      topStyle: 'shirt',
      shirtColor: CLOTH_COLORS[2],
      glasses: 'wayfarer',
      idCard: true,
    },
    waypoints: [[-171, 13.5]],
    facing: Math.PI / 2,
    lines: [
      'Welcome to SRM Kattankulathur! Right ahead along Main Avenue is Vendhar Square and our 18-metre Clock Tower.',
      'Behind the Clock Tower rises the G+15 University Building — walk straight through its south portico to explore the Central Atrium and the RFID Central Library!',
      'Press M anytime to open the Campus Map and activate a golden 3D road guide to Tech Park, Java Green, or T. P. Ganesan Auditorium.',
    ],
  },
  {
    id: 'npc-ananya',
    name: 'Ananya Sundaram',
    role: '2nd Year B.Arch • SAID Design Studio',
    config: {
      ...DEFAULT_FEMALE,
      skin: SKIN_TONES[2],
      hairStyle: 'curlyLong',
      topStyle: 'oversized',
      shirtColor: CLOTH_COLORS[7],
      bottomStyle: 'jeans',
      neckAccessory: 'headphones',
      backpack: 'laptopBag',
    },
    waypoints: [
      [-108, 9.5],
      [-56, 9.5],
      [-14, 9.5],
      [-56, 9.5],
    ],
    speed: 2.1,
    lines: [
      'Have you seen the School of Architecture block up on Tech Park Avenue? We have cantilevered concrete studios and sawtooth north-light skylights.',
      'Try toggling Evening lighting in Settings — the whole boulevard from Arch Gate to Auditorium lights up warmly!',
    ],
  },
  {
    id: 'npc-karthik',
    name: 'Karthik Meyyappan',
    role: 'Final Year ECE • Research Scholar',
    config: {
      ...DEFAULT_MALE,
      skin: SKIN_TONES[4],
      hairStyle: 'short',
      facialDetail: 'stubble',
      topStyle: 'hoodie',
      shirtColor: CLOTH_COLORS[4],
      bottomStyle: 'joggers',
      footwearStyle: 'sports',
    },
    waypoints: [[-44, 3.5]],
    facing: 0,
    lines: [
      'The University Building has 15 floors above ground! Our Central Library occupies 1.5 lakh square feet in the East Podium wing.',
      'Walk inside and check out the automated RFID turnstiles and reading stacks — there might even be a collectible hidden inside!',
    ],
  },
  {
    id: 'npc-divya',
    name: 'Divya Narayanan',
    role: '2nd Year Biotechnology • Bioengineering',
    config: {
      ...DEFAULT_FEMALE,
      skin: SKIN_TONES[1],
      hairStyle: 'ponytail',
      topStyle: 'tshirt',
      shirtColor: CLOTH_COLORS[10],
      bottomStyle: 'trousers',
      pantsColor: PANTS_COLORS[6],
      glasses: 'roundWire',
    },
    waypoints: [[22, 3.2]],
    facing: 0,
    lines: [
      'Nothing beats a ₹15 Kumbakonam filter coffee and podi dosa at Java Green between morning labs!',
      'Our Bioengineering Block is the G+6 teal-louvred building right next to SRM Tech Park in the north-east sector.',
    ],
  },
  {
    id: 'npc-rohan',
    name: 'Rohan Sharma',
    role: 'Aaruush & Robotics Club Lead • CSE AI',
    config: {
      ...DEFAULT_MALE,
      skin: SKIN_TONES[2],
      hairStyle: 'curlyCrop',
      topStyle: 'sweatshirt',
      shirtColor: CLOTH_COLORS[1],
      bottomStyle: 'jeans',
      neckAccessory: 'headphones',
      watch: 'smartwatch',
    },
    waypoints: [[128, -120]],
    facing: 0,
    lines: [
      'Welcome to SRM Tech Park! Both Tech Park 1 and Tech Park 2 right beside us stand Ground + 15 floors tall.',
      'Head inside the Tech Park atrium and look up — the twin slabs are linked by open collaborative sky-terraces, and the Ground-Floor AI Lab on the right is open!',
    ],
  },
  {
    id: 'npc-meera',
    name: 'Meera Rajagopal',
    role: 'Milan Cultural Coordinator',
    config: {
      ...DEFAULT_FEMALE,
      skin: SKIN_TONES[3],
      hairStyle: 'bun',
      facialDetail: 'bindi',
      topStyle: 'shirt',
      shirtColor: CLOTH_COLORS[11],
      bottomStyle: 'trousers',
      footwearStyle: 'sandals',
    },
    waypoints: [[82, 22]],
    facing: -Math.PI / 2,
    lines: [
      'Dr. T. P. Ganesan Auditorium seats over 3,000 people in a completely column-free acoustic hall for Convocations and Milan!',
      'Fun SRM architecture fact: see those two giant exterior ramps on the left and right? Mini Auditorium I and II are built directly underneath them! Try walking up the north ramp.',
    ],
  },
  {
    id: 'npc-vikram',
    name: 'Vikram Aditya',
    role: '1st Year Mechanical • Paari Hostel',
    config: {
      ...DEFAULT_MALE,
      skin: SKIN_TONES[5],
      hairStyle: 'buzz',
      topStyle: 'tshirt',
      shirtColor: CLOTH_COLORS[5],
      bottomStyle: 'shorts',
      footwearStyle: 'sports',
      backpack: 'daypack',
    },
    waypoints: [
      [65, -20],
      [65, -95],
      [115, -118],
      [65, -95],
    ],
    speed: 2.3,
    lines: [
      'Sprinting from Paari Hostel to morning lectures in CRC Block is basically our daily cardio!',
      'All five major men’s hostel blocks — Paari, Kaari, Oori, Adhiyaman, and Nelson Mandela — are G+9 towers down on Hostel Avenue past the Sports Ground.',
    ],
  },
  {
    id: 'npc-sneha',
    name: 'Sneha Menon',
    role: 'BDS Intern • SRM Dental College',
    config: {
      ...DEFAULT_FEMALE,
      skin: SKIN_TONES[0],
      hairStyle: 'bob',
      hairColor: HAIR_COLORS[2],
      topStyle: 'shirt',
      shirtColor: CLOTH_COLORS[0],
      bottomStyle: 'trousers',
      pantsColor: PANTS_COLORS[3],
      glasses: 'aviator',
    },
    waypoints: [
      [-32, 56],
      [38, 56],
    ],
    speed: 1.95,
    lines: [
      'Taking a quiet walk through the Engineering Quadrangle! Inside CRC Block you can open Lecture Hall CRC-101 or climb the stairs to the first-floor balcony.',
      'If you head north from Vendhar Square past our Dental College, you’ll find a peaceful garden overlooking Potheri Lake.',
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

  // Register interactive dialogue trigger (updates position dynamically for walking NPCs!)
  const interactPos = useMemo(() => new THREE.Vector3(npc.waypoints[0][0], 1.0, npc.waypoints[0][1]), [npc.waypoints]);

  useEffect(() => {
    return registerInteractable({
      id: npc.id,
      position: interactPos,
      radius: 2.8,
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
      const show = distToPlayer < 165;
      if (show !== visible) setVisible(show);
    }
    if (!visible) return;

    const st = useGameStore.getState();
    const isTalkingToMe = st.dialogue?.npcName === npc.name;

    if (isTalkingToMe || distToPlayer < 3.2) {
      // Face the player and wave or talk!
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
