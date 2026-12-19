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
    role: '3rd Year CSE • Arch Gate Orientation Guide',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[3], hairStyle: 'side', topStyle: 'shirt', shirtColor: CLOTH_COLORS[2], glasses: 'wayfarer' },
    waypoints: [[-454, 130.5]],
    facing: Math.PI / 2,
    lines: [
      'Welcome through the Pink-and-White SRM Main Arch Gate! Behind us across GST Road is Potheri Suburban Railway Station.',
      'Walk straight east past the Main Bus Stand and Vendhar Square to reach the Clock Tower Circle, Java Food Court, and our G+15 University Building!',
      'Open the Campus Map with M to filter all 85 campus structures across Academic Buildings, Food & Cafeterias, Hostels, Sports, Facilities, and Transport.',
    ],
  },
  {
    id: 'npc-ananya',
    name: 'Ananya Sundaram',
    role: 'B.Arch Studio • Annexure I',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[2], hairStyle: 'curlyLong', topStyle: 'oversized', shirtColor: CLOTH_COLORS[7], neckAccessory: 'headphones' },
    waypoints: [
      [-390, 128],
      [-320, 128],
    ],
    speed: 2.1,
    lines: [
      'Vendhar Square right here on the left is awesome for evening bakery snacks, while Java Food Court up by the Clock Tower has 20+ open-air stalls!',
      'Our Architecture, B.Arch A, and B.Arch B studio blocks are up north in Annexure I near MBA and Tech Park.',
    ],
  },
  {
    id: 'npc-karthik',
    name: 'Karthik Meyyappan',
    role: 'Final Year ECE • Annexure II',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[4], hairStyle: 'short', facialDetail: 'stubble', topStyle: 'hoodie', shirtColor: CLOTH_COLORS[4], bottomStyle: 'joggers' },
    waypoints: [[-192, 100]],
    facing: 0,
    lines: [
      'This is the G+15 University Administrative Building (4.66 lakh sq. ft.)! Step inside the south portico — the West Wing houses the UB Ground Floor Canteen, and there are food outlets on the 5th and 8th floors too.',
      'Just east across the courtyard is our standalone glazed SRM Central Library building with RFID gates and quiet reading stacks.',
    ],
  },
  {
    id: 'npc-divya',
    name: 'Divya Narayanan',
    role: '2nd Year Bioengineering • Java Regular',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[1], hairStyle: 'ponytail', topStyle: 'tshirt', shirtColor: CLOTH_COLORS[10], glasses: 'roundWire' },
    waypoints: [[-254, 122]],
    facing: 0,
    lines: [
      'Java Green right next to the Clock Tower is the heartbeat of campus between classes!',
      'Try sitting at one of the pavilion tables or interacting with the stall counter to check out the menu.',
    ],
  },
  {
    id: 'npc-rohan',
    name: 'Rohan Sharma',
    role: 'Robotics Lead • SRM Tech Park',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[2], hairStyle: 'curlyCrop', topStyle: 'sweatshirt', shirtColor: CLOTH_COLORS[1], neckAccessory: 'headphones' },
    waypoints: [[38, -93]],
    facing: 0,
    lines: [
      'Check out the iconic yellow-and-blue G+15 SRM Tech Park with its pink architectural bands — and right next door to the east is the separate orange G+15 Tech Park 2!',
      'Walk inside Tech Park 1 to explore the skylit Central Atrium and our ground-floor AI & Computing Lab.',
    ],
  },
  {
    id: 'npc-meera',
    name: 'Meera Rajagopal',
    role: 'Aerospace Club • Main Campus Hangars',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[3], hairStyle: 'bun', facialDetail: 'bindi', topStyle: 'shirt', shirtColor: CLOTH_COLORS[11], footwearStyle: 'sandals' },
    waypoints: [[126, 149]],
    facing: 0,
    lines: [
      'Down here in the Main Campus engineering workshop belt we have Mechanical A through E, Automobile Block, Structural Testing Lab, and our two huge G+1 Hangars!',
      'Step inside the Aerospace Hangar right behind me to see the full-scale trainer aircraft!',
    ],
  },
  {
    id: 'npc-vikram',
    name: 'Vikram Aditya',
    role: '1st Year Mechanical • Paari Hostel',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[5], hairStyle: 'buzz', topStyle: 'tshirt', shirtColor: CLOTH_COLORS[5], bottomStyle: 'shorts', footwearStyle: 'sports' },
    waypoints: [
      [-370, 215],
      [-260, 215],
    ],
    speed: 2.25,
    lines: [
      'This southern enclave near the Arch Gate has Paari, Kaari, Oori, Adhiyaman, and Nelson Mandela — all Ground + 9 residential towers plus our West Hostel Mess!',
      'Up north near Tech Park you’ll find Sannasi A/B/C, Agasthiyar, ESQ, and the G+15 Kopperundevi (M-Block) tower.',
    ],
  },
  {
    id: 'npc-sneha',
    name: 'Sneha Menon',
    role: 'MBBS Intern • SRM Medical & Global Hospitals',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[0], hairStyle: 'bob', hairColor: HAIR_COLORS[2], topStyle: 'shirt', shirtColor: CLOTH_COLORS[0], pantsColor: PANTS_COLORS[3] },
    waypoints: [[242, 4]],
    facing: Math.PI / 2,
    lines: [
      'Welcome to the Eastern Healthcare Precinct! Here we have SRM Medical College Hospital, SRM Global Hospitals, and the Dental College & Hospital.',
      'Just west across the avenue are the Sports Ground and the Aquatic Complex Olympic swimming pool.',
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
