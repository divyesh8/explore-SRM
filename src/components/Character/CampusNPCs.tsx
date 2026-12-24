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
  idleAnim?: AnimState;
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
    id: 'npc-security-main',
    name: 'Officer Selvam',
    role: 'SRM Campus Security • Main Arch Gate',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[4], hairStyle: 'buzz', facialDetail: 'moustache', topStyle: 'shirt', shirtColor: '#c9b38c', pantsColor: '#2c261d', backpack: 'none', idCard: true },
    waypoints: [bPt('main-arch-gate', 2.6, 6.2)],
    facing: bRot('main-arch-gate', -Math.PI / 2),
    lines: [
      'Vanakkam! Welcome to SRM Institute of Science and Technology, Kattankulathur.',
      'Please carry your SRM student ID card on campus. Watch out for SRM shuttle buses along Central Avenue and PF Hostel Road!',
    ],
  },
  {
    id: 'npc-security-gate4',
    name: 'Officer Murugan',
    role: 'SRM Campus Security • Gate No. 4 / Out Gate',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[5], hairStyle: 'short', facialDetail: 'moustache', topStyle: 'shirt', shirtColor: '#c9b38c', pantsColor: '#2c261d', backpack: 'none', idCard: true },
    waypoints: [bPt('gate-4-out-gate', 4.5, -7.8)],
    facing: bRot('gate-4-out-gate', Math.PI / 2),
    lines: [
      'This is SRM Gate No. 4 / Out Gate right beside the Western Triangular Lake and SRM Out Gate Bus Stop!',
      'Head straight east along Central Avenue for University Building (G+15), Central Library, Java Food Court, and the Clock Tower!',
    ],
  },
  {
    id: 'npc-museum-docent',
    name: 'Dr. Kavitha Raman',
    role: 'Curator • Vendhar Museum (Oct 2024)',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[2], hairStyle: 'bun', facialDetail: 'bindi', topStyle: 'shirt', shirtColor: '#16386b', glasses: 'roundWire', backpack: 'none' },
    waypoints: [bPt('vendhar-museum', 4.0, 17.5)],
    facing: bRot('vendhar-museum', 0),
    lines: [
      'Welcome to Vendhar Museum — "Makers of the Modern World", inaugurated in October 2024 right here on Swami Vivekananda Road!',
      'Walk right inside through the main colonnade to explore our bronze sculpture promenade, Space & Rocketry showcase, and immersive AI Cinema!',
    ],
  },
  {
    id: 'npc-java-seated',
    name: 'Siddharth Rao',
    role: '3rd Year AI & DS • Java Food Court',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[2], hairStyle: 'mediumWavy', topStyle: 'oversized', shirtColor: CLOTH_COLORS[9], neckAccessory: 'headphones', backpack: 'none' },
    waypoints: [bPt('java-food-court', -3.5, 9.2)],
    facing: bRot('java-food-court', Math.PI),
    idleAnim: 'sit',
    lines: [
      'Nothing beats filter coffee and podi dosa at Java Green right after a lab session!',
      'You can also check out Vendhar Square across the Clock Tower roundabout or the 650-seat Tech Park Canteen up on SRM Auditorium Road.',
    ],
  },
  {
    id: 'npc-nblock-resident',
    name: 'Pranav Deshmukh',
    role: '2nd Year CSE • N Block Hostel (G+19)',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[1], hairStyle: 'side', topStyle: 'hoodie', shirtColor: CLOTH_COLORS[6], bottomStyle: 'joggers', footwearStyle: 'sports' },
    waypoints: [bPt('n-block-hostel', -4.0, 26.5)],
    facing: bRot('n-block-hostel', 0),
    lines: [
      'N Block is our flagship 20-floor (G+19) AC hostel overlooking Potheri Lake to the south and the Sports Ground & Aquatic Complex to the north!',
      'Step through the reception lobby doors to check out the warden desk and express lift bank, or head east across PF Hostel Road to the 5-spoke SRM General Hospital.',
    ],
  },
  {
    id: 'npc-vikram',
    name: 'Vikram Aditya',
    role: '1st Year Mechanical • Men\'s Hostel Column',
    config: { ...DEFAULT_MALE, skin: SKIN_TONES[5], hairStyle: 'buzz', topStyle: 'tshirt', shirtColor: CLOTH_COLORS[5], bottomStyle: 'shorts', footwearStyle: 'sports' },
    waypoints: [bPt('kaari-hostel', -10, 10.8), bPt('oori-hostel', 10, 10.8)],
    speed: 2.1,
    lines: [
      'Along this North-South hostel avenue sit Kaari, Oori, Adhiyaman, Nelson Mandela (enterable reception lobby!), and Agasthiyar right down to Potheri Lake!',
      'East of us are Sannasi A/B/C, Sannasi Mess, Shiva Temple, Kopperundevi M-Block (G+15), and the massive G+19 N Block tower.',
    ],
  },
  {
    id: 'npc-sneha',
    name: 'Sneha Menon',
    role: 'MBBS Intern • SRM General & Global Hospitals',
    config: { ...DEFAULT_FEMALE, skin: SKIN_TONES[0], hairStyle: 'bob', hairColor: HAIR_COLORS[2], topStyle: 'shirt', shirtColor: CLOTH_COLORS[0], pantsColor: PANTS_COLORS[3] },
    waypoints: [bPt('srm-global-hospitals', 0, 19.5)],
    facing: bRot('srm-global-hospitals', 0),
    lines: [
      'Welcome to the Eastern Medical Precinct along PF HOSTEL ROAD! Right behind us are SRM Global Hospitals, the iconic 5-spoke radial SRM General Hospital (with F-Block Food Court), and the curved Medical College Hospital!',
      'Overlooking the Eastern Lake behind the hospital are D-Block Men\'s Hostel and the Maintenance Department.',
    ],
  },
];

function NPCActor({ npc }: { npc: NPCDef }) {
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(npc.waypoints[0][0], 0.06, npc.waypoints[0][1]));
  const wpIdx = useRef(0);
  const yawRef = useRef(npc.facing ?? 0);
  const [anim, setAnim] = useState<AnimState>(npc.waypoints.length > 1 ? 'walk' : npc.idleAnim ?? 'idle');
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

    if (isTalkingToMe || (distToPlayer < 3.2 && npc.idleAnim !== 'sit')) {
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
      const baseAnim = npc.idleAnim ?? 'idle';
      if (anim !== baseAnim) setAnim(baseAnim);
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
