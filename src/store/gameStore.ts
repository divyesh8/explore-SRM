import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Screen = 'menu' | 'customize' | 'settings' | 'about' | 'playing';
export type Gender = 'male' | 'female';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening';
export type CameraMode = 'third' | 'first';
export type InspectCameraMode = 'play' | 'ortho' | 'building';

export interface DebugLayers {
  campusBoundary: boolean;
  pedestrianPaths: boolean;
  colliders: boolean;
  externalRoads: boolean;
  gstHighway: boolean;
  railwayTracks: boolean;
  railwayStation: boolean;
  overbridge: boolean;
  walls: boolean;
  trees: boolean;
  streetlights: boolean;
  externalBuildings: boolean;
  geoGrid: boolean;
}

export const DEFAULT_DEBUG_LAYERS: DebugLayers = {
  campusBoundary: true,
  pedestrianPaths: true,
  colliders: false,
  externalRoads: true,
  gstHighway: true,
  railwayTracks: true,
  railwayStation: true,
  overbridge: true,
  walls: true,
  trees: false,
  streetlights: false,
  externalBuildings: true,
  geoGrid: true,
};

/* --- Part 4: Full Character Studio Types --- */
export type FacePreset = 'classic' | 'sharp' | 'soft' | 'round';
export type EyeShape = 'almond' | 'round' | 'hooded' | 'upturned';
export type EyebrowStyle = 'natural' | 'arched' | 'thick' | 'straight';
export type FacialDetail = 'none' | 'bindi' | 'stubble' | 'freckles' | 'moustache';

export type HairStyle =
  | 'short'
  | 'side'
  | 'buzz'
  | 'mediumWavy'
  | 'bob'
  | 'long'
  | 'ponytail'
  | 'bun'
  | 'curlyCrop'
  | 'curlyLong';

export type TopStyle = 'tshirt' | 'oversized' | 'hoodie' | 'shirt' | 'sweatshirt';
export type BottomStyle = 'jeans' | 'joggers' | 'trousers' | 'shorts';
export type FootwearStyle = 'sneakers' | 'casual' | 'sports' | 'sandals';

export type WatchStyle = 'none' | 'analog' | 'smartwatch';
export type GlassesStyle = 'none' | 'wayfarer' | 'roundWire' | 'aviator';
export type BackpackStyle = 'none' | 'daypack' | 'laptopBag';
export type NeckAccessory = 'none' | 'headphones' | 'scarf';

export type HeightPreset = 'compact' | 'average' | 'tall';
export type BuildPreset = 'lean' | 'athletic' | 'broad';

export interface CharacterConfig {
  gender: Gender;
  // Face
  skin: string;
  facePreset: FacePreset;
  eyeShape: EyeShape;
  eyebrowStyle: EyebrowStyle;
  facialDetail: FacialDetail;
  // Hair
  hairStyle: HairStyle;
  hairColor: string;
  // Clothing
  topStyle: TopStyle;
  shirtColor: string;
  bottomStyle: BottomStyle;
  pantsColor: string;
  // Footwear
  footwearStyle: FootwearStyle;
  shoeColor: string;
  // Accessories
  watch: WatchStyle;
  glasses: GlassesStyle;
  backpack: BackpackStyle;
  idCard: boolean;
  neckAccessory: NeckAccessory;
  // Body
  heightPreset: HeightPreset;
  buildPreset: BuildPreset;
  proportion: number; // 0.94 .. 1.08 shoulder/frame scalar
}

export interface Settings {
  graphics: GraphicsQuality;
  timeOfDay: TimeOfDay;
  mouseSensitivity: number;
  invertY: boolean;
  fov: number;
  showFps: boolean;
  masterVolume: number;
}

export interface Notification {
  id: number;
  title: string;
  body?: string;
  kind: 'discovery' | 'mission' | 'info';
}

export interface SignContent {
  title: string;
  body: string;
}

export interface DialogueContent {
  npcName: string;
  role: string;
  lines: string[];
  index: number;
}

interface GameState {
  screen: Screen;
  returnToPlayFromStudio: boolean;
  paused: boolean;
  pauseView: 'main' | 'map' | 'settings';
  mapOpenedDirect: boolean;
  loaded: boolean;
  character: CharacterConfig;
  settings: Settings;
  cameraMode: CameraMode;
  alignmentDebug: boolean;
  topDownCamera: boolean;
  inspectMode: InspectCameraMode;
  inspectBuildingId: string | null;
  debugLayers: DebugLayers;

  currentZone: string | null;
  currentZoneId: string | null;
  currentZoneSub: string | null;
  prompt: string | null;
  sign: SignContent | null;
  dialogue: DialogueContent | null;
  seated: boolean;
  notifications: Notification[];

  // Exploration, Navigation, Missions, Collectibles & Daily Challenges
  discovered: string[];
  collectedIds: string[];
  completedMissions: string[];
  talkedNpcs: string[];
  satCount: number;
  navTargetId: string | null;

  setScreen: (s: Screen, fromPlay?: boolean) => void;
  setPaused: (p: boolean) => void;
  setPauseView: (v: GameState['pauseView']) => void;
  openMapDirect: () => void;
  setLoaded: (l: boolean) => void;
  setCharacter: (c: Partial<CharacterConfig>) => void;
  randomizeCharacter: (gender?: Gender) => void;
  resetCharacter: (gender?: Gender) => void;
  setSettings: (s: Partial<Settings>) => void;
  toggleCameraMode: () => void;
  setAlignmentDebug: (v: boolean) => void;
  toggleAlignmentDebug: () => void;
  setTopDownCamera: (v: boolean) => void;
  toggleTopDownCamera: () => void;
  setInspectMode: (mode: InspectCameraMode, buildingId?: string | null) => void;
  setInspectBuildingId: (id: string | null) => void;
  toggleDebugLayer: (layer: keyof DebugLayers) => void;
  setZone: (zone: string | null, sub?: string | null, id?: string | null) => void;
  setPrompt: (p: string | null) => void;
  setSign: (s: SignContent | null) => void;
  setDialogue: (d: DialogueContent | null) => void;
  advanceDialogue: () => void;
  setSeated: (s: boolean) => void;
  notify: (n: Omit<Notification, 'id'>) => void;
  dismiss: (id: number) => void;
  discover: (id: string) => boolean;
  collectItem: (id: string, label: string) => void;
  completeMission: (id: string, title: string) => void;
  recordNpcTalk: (npcId: string) => void;
  setNavTarget: (landmarkId: string | null) => void;
}

export const SKIN_TONES = ['#f3cfb0', '#e5b68d', '#d1996c', '#bc8154', '#a1683f', '#83502e', '#653c21', '#4b2b17'];
export const HAIR_COLORS = ['#110e0e', '#241811', '#3e271a', '#5e3c23', '#7a3520', '#7c8087'];
export const CLOTH_COLORS = [
  '#f4f4f2', '#191d24', '#16386b', '#7f242c', '#24583c', '#d1a32a',
  '#554575', '#cf6a3e', '#5d8eb0', '#8d7d67', '#296e68', '#b84a62',
];
export const PANTS_COLORS = ['#1d2b47', '#23252a', '#4d463c', '#35495e', '#c6b697', '#3f4f38', '#e6e2d8', '#68768a'];
export const SHOE_COLORS = ['#f2f2f0', '#1a1c20', '#69472a', '#1c3b6b', '#a83232', '#c7b89c'];

export const DEFAULT_MALE: CharacterConfig = {
  gender: 'male',
  skin: SKIN_TONES[3],
  facePreset: 'classic',
  eyeShape: 'almond',
  eyebrowStyle: 'natural',
  facialDetail: 'none',
  hairStyle: 'short',
  hairColor: HAIR_COLORS[0],
  topStyle: 'shirt',
  shirtColor: CLOTH_COLORS[2],
  bottomStyle: 'jeans',
  pantsColor: PANTS_COLORS[0],
  footwearStyle: 'sneakers',
  shoeColor: SHOE_COLORS[0],
  watch: 'smartwatch',
  glasses: 'none',
  backpack: 'daypack',
  idCard: true,
  neckAccessory: 'none',
  heightPreset: 'average',
  buildPreset: 'athletic',
  proportion: 1.0,
};

export const DEFAULT_FEMALE: CharacterConfig = {
  gender: 'female',
  skin: SKIN_TONES[2],
  facePreset: 'soft',
  eyeShape: 'almond',
  eyebrowStyle: 'arched',
  facialDetail: 'bindi',
  hairStyle: 'ponytail',
  hairColor: HAIR_COLORS[1],
  topStyle: 'oversized',
  shirtColor: CLOTH_COLORS[3],
  bottomStyle: 'jeans',
  pantsColor: PANTS_COLORS[0],
  footwearStyle: 'sneakers',
  shoeColor: SHOE_COLORS[0],
  watch: 'analog',
  glasses: 'none',
  backpack: 'daypack',
  idCard: true,
  neckAccessory: 'none',
  heightPreset: 'average',
  buildPreset: 'lean',
  proportion: 1.0,
};

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let notifId = 1;

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      screen: 'menu',
      returnToPlayFromStudio: false,
      paused: false,
      pauseView: 'main',
      mapOpenedDirect: false,
      loaded: false,
      character: DEFAULT_MALE,
      settings: {
        graphics: 'medium',
        timeOfDay: 'afternoon',
        mouseSensitivity: 1,
        invertY: false,
        fov: 60,
        showFps: false,
        masterVolume: 0.7,
      },
      cameraMode: 'third',
      alignmentDebug: false,
      topDownCamera: false,
      inspectMode: 'play',
      inspectBuildingId: 'university-building',
      debugLayers: { ...DEFAULT_DEBUG_LAYERS },
      currentZone: null,
      currentZoneId: null,
      currentZoneSub: null,
      prompt: null,
      sign: null,
      dialogue: null,
      seated: false,
      notifications: [],

      discovered: [],
      collectedIds: [],
      completedMissions: [],
      talkedNpcs: [],
      satCount: 0,
      navTargetId: null,

      setScreen: (screen, fromPlay = false) =>
        set({
          screen,
          returnToPlayFromStudio: fromPlay,
          paused: false,
          pauseView: 'main',
          mapOpenedDirect: false,
          sign: null,
          dialogue: null,
          prompt: null,
          seated: false,
          loaded: screen === 'playing' ? get().loaded : false,
        }),
      setPaused: (paused) => set({ paused, pauseView: 'main', mapOpenedDirect: false }),
      setPauseView: (pauseView) => set({ pauseView, mapOpenedDirect: false }),
      openMapDirect: () => set({ paused: true, pauseView: 'map', mapOpenedDirect: true }),
      setLoaded: (loaded) => set({ loaded }),
      setCharacter: (c) => set({ character: { ...get().character, ...c } }),

      randomizeCharacter: (genderArg) => {
        const g = genderArg ?? get().character.gender;
        const maleHairs: HairStyle[] = ['short', 'side', 'buzz', 'mediumWavy', 'curlyCrop'];
        const femaleHairs: HairStyle[] = ['ponytail', 'long', 'bun', 'bob', 'curlyLong', 'mediumWavy'];
        set({
          character: {
            gender: g,
            skin: pick(SKIN_TONES),
            facePreset: pick(['classic', 'sharp', 'soft', 'round'] as const),
            eyeShape: pick(['almond', 'round', 'hooded', 'upturned'] as const),
            eyebrowStyle: pick(['natural', 'arched', 'thick', 'straight'] as const),
            facialDetail: g === 'male' ? pick(['none', 'none', 'stubble', 'moustache'] as const) : pick(['none', 'bindi', 'freckles'] as const),
            hairStyle: pick(g === 'male' ? maleHairs : femaleHairs),
            hairColor: pick(HAIR_COLORS.slice(0, 5)),
            topStyle: pick(['tshirt', 'oversized', 'hoodie', 'shirt', 'sweatshirt'] as const),
            shirtColor: pick(CLOTH_COLORS),
            bottomStyle: pick(['jeans', 'joggers', 'trousers', 'shorts'] as const),
            pantsColor: pick(PANTS_COLORS),
            footwearStyle: pick(['sneakers', 'casual', 'sports', 'sandals'] as const),
            shoeColor: pick(SHOE_COLORS),
            watch: pick(['none', 'analog', 'smartwatch'] as const),
            glasses: pick(['none', 'none', 'wayfarer', 'roundWire', 'aviator'] as const),
            backpack: pick(['none', 'daypack', 'laptopBag'] as const),
            idCard: Math.random() > 0.25,
            neckAccessory: pick(['none', 'none', 'headphones', 'scarf'] as const),
            heightPreset: pick(['compact', 'average', 'tall'] as const),
            buildPreset: pick(['lean', 'athletic', 'broad'] as const),
            proportion: Number((0.95 + Math.random() * 0.12).toFixed(2)),
          },
        });
      },

      resetCharacter: (genderArg) => {
        const g = genderArg ?? get().character.gender;
        set({ character: g === 'female' ? { ...DEFAULT_FEMALE } : { ...DEFAULT_MALE } });
      },

      setSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      toggleCameraMode: () => set({ cameraMode: get().cameraMode === 'third' ? 'first' : 'third' }),
      setAlignmentDebug: (alignmentDebug) => set({ alignmentDebug }),
      toggleAlignmentDebug: () => set({ alignmentDebug: !get().alignmentDebug }),
      setTopDownCamera: (topDownCamera) =>
        set({ topDownCamera, inspectMode: topDownCamera ? 'ortho' : 'play' }),
      toggleTopDownCamera: () => {
        const next = get().inspectMode !== 'ortho';
        set({ topDownCamera: next, inspectMode: next ? 'ortho' : 'play' });
      },
      setInspectMode: (inspectMode, buildingId) =>
        set((st) => ({
          inspectMode,
          topDownCamera: inspectMode === 'ortho',
          inspectBuildingId: buildingId !== undefined ? buildingId : st.inspectBuildingId ?? 'university-building',
        })),
      setInspectBuildingId: (inspectBuildingId) => set({ inspectBuildingId }),
      toggleDebugLayer: (layer) =>
        set((st) => ({ debugLayers: { ...st.debugLayers, [layer]: !st.debugLayers[layer] } })),
      setZone: (currentZone, sub = null, id = null) => {
        const st = get();
        if (st.currentZone !== currentZone || st.currentZoneSub !== sub || st.currentZoneId !== id) {
          set({ currentZone, currentZoneSub: sub, currentZoneId: id });
        }
      },
      setPrompt: (prompt) => {
        if (get().prompt !== prompt) set({ prompt });
      },
      setSign: (sign) => set({ sign }),
      setDialogue: (dialogue) => set({ dialogue }),
      advanceDialogue: () => {
        const d = get().dialogue;
        if (!d) return;
        if (d.index + 1 < d.lines.length) {
          set({ dialogue: { ...d, index: d.index + 1 } });
        } else {
          set({ dialogue: null });
        }
      },
      setSeated: (seated) =>
        set((st) => ({ seated, satCount: seated ? st.satCount + 1 : st.satCount })),
      notify: (n) => {
        const id = notifId++;
        set({ notifications: [...get().notifications, { ...n, id }].slice(-4) });
        setTimeout(() => get().dismiss(id), 4600);
      },
      dismiss: (id) => set({ notifications: get().notifications.filter((n) => n.id !== id) }),
      discover: (id) => {
        if (get().discovered.includes(id)) return false;
        set({ discovered: [...get().discovered, id] });
        return true;
      },
      collectItem: (id, label) => {
        if (get().collectedIds.includes(id)) return;
        const next = [...get().collectedIds, id];
        set({ collectedIds: next });
        get().notify({
          kind: 'discovery',
          title: `Collectible Found: ${label}`,
          body: `Campus Memorabilia (${next.length}/8 collected)`,
        });
      },
      completeMission: (id, title) => {
        if (get().completedMissions.includes(id)) return;
        set({ completedMissions: [...get().completedMissions, id] });
        get().notify({
          kind: 'mission',
          title: `Mission Completed!`,
          body: title,
        });
      },
      recordNpcTalk: (npcId) => {
        if (get().talkedNpcs.includes(npcId)) return;
        set({ talkedNpcs: [...get().talkedNpcs, npcId] });
      },
      setNavTarget: (navTargetId) => {
        set({ navTargetId });
        if (navTargetId) {
          get().notify({
            kind: 'info',
            title: 'Navigation Guide Active',
            body: 'Follow the golden 3D route markers along campus roads.',
          });
        }
      },
    }),
    {
      name: 'srm-life-save-v2',
      partialize: (s) => ({
        character: s.character,
        settings: s.settings,
        discovered: s.discovered,
        collectedIds: s.collectedIds,
        completedMissions: s.completedMissions,
        talkedNpcs: s.talkedNpcs,
        satCount: s.satCount,
        cameraMode: s.cameraMode,
      }),
    },
  ),
);
