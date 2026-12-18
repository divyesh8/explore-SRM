import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Screen = 'menu' | 'customize' | 'settings' | 'about' | 'playing';
export type Gender = 'male' | 'female';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening';
export type CameraMode = 'third' | 'first';
export type HairStyle = 'short' | 'buzz' | 'side' | 'long' | 'ponytail' | 'bun';
export type ShirtStyle = 'tshirt' | 'shirt' | 'hoodie' | 'kurta';

export interface CharacterConfig {
  gender: Gender;
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  shirtStyle: ShirtStyle;
  shirtColor: string;
  pantsColor: string;
  shoeColor: string;
}

export interface Settings {
  graphics: GraphicsQuality;
  timeOfDay: TimeOfDay;
  mouseSensitivity: number; // 0.2 .. 3
  invertY: boolean;
  fov: number;
  showFps: boolean;
  masterVolume: number;
}

export interface Notification {
  id: number;
  title: string;
  body?: string;
  kind: 'discovery' | 'info';
}

export interface SignContent {
  title: string;
  body: string;
}

interface GameState {
  screen: Screen;
  paused: boolean;
  pauseView: 'main' | 'map' | 'settings';
  loaded: boolean;
  character: CharacterConfig;
  settings: Settings;
  cameraMode: CameraMode;

  currentZone: string | null;
  currentZoneSub: string | null;
  prompt: string | null;
  sign: SignContent | null;
  seated: boolean;
  notifications: Notification[];
  discovered: string[];

  setScreen: (s: Screen) => void;
  setPaused: (p: boolean) => void;
  setPauseView: (v: GameState['pauseView']) => void;
  setLoaded: (l: boolean) => void;
  setCharacter: (c: Partial<CharacterConfig>) => void;
  setSettings: (s: Partial<Settings>) => void;
  toggleCameraMode: () => void;
  setZone: (zone: string | null, sub?: string | null) => void;
  setPrompt: (p: string | null) => void;
  setSign: (s: SignContent | null) => void;
  setSeated: (s: boolean) => void;
  notify: (n: Omit<Notification, 'id'>) => void;
  dismiss: (id: number) => void;
  discover: (id: string) => boolean;
}

export const SKIN_TONES = ['#f1c9a5', '#e0ac82', '#c68b5e', '#a86f45', '#8a5633', '#5e3a22'];
export const HAIR_COLORS = ['#141010', '#2b1d14', '#4a3020', '#6b4a2b', '#8c8c8c'];
export const CLOTH_COLORS = [
  '#f4f4f2', '#1c1f26', '#2f4a7a', '#7a2f35', '#3e6b48', '#c9a227', '#6d5a8c', '#d9774b', '#8fb3c9', '#9b8b74',
];
export const PANTS_COLORS = ['#1f2a44', '#2a2a2e', '#5b5246', '#3b4a5e', '#c7b89a', '#4a5a3c', '#e8e4da'];
export const SHOE_COLORS = ['#f2f2f2', '#1b1b1b', '#6b4a2b', '#2f4a7a', '#b23a3a'];

export const DEFAULT_MALE: CharacterConfig = {
  gender: 'male',
  skin: SKIN_TONES[2],
  hairStyle: 'short',
  hairColor: HAIR_COLORS[0],
  shirtStyle: 'shirt',
  shirtColor: CLOTH_COLORS[2],
  pantsColor: PANTS_COLORS[0],
  shoeColor: SHOE_COLORS[0],
};

export const DEFAULT_FEMALE: CharacterConfig = {
  gender: 'female',
  skin: SKIN_TONES[1],
  hairStyle: 'ponytail',
  hairColor: HAIR_COLORS[1],
  shirtStyle: 'kurta',
  shirtColor: CLOTH_COLORS[3],
  pantsColor: PANTS_COLORS[6],
  shoeColor: SHOE_COLORS[2],
};

let notifId = 1;

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      screen: 'menu',
      paused: false,
      pauseView: 'main',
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
      currentZone: null,
      currentZoneSub: null,
      prompt: null,
      sign: null,
      seated: false,
      notifications: [],
      discovered: [],

      setScreen: (screen) =>
        set({ screen, paused: false, pauseView: 'main', sign: null, prompt: null, seated: false, loaded: screen === 'playing' ? get().loaded : false }),
      setPaused: (paused) => set({ paused, pauseView: 'main' }),
      setPauseView: (pauseView) => set({ pauseView }),
      setLoaded: (loaded) => set({ loaded }),
      setCharacter: (c) => set({ character: { ...get().character, ...c } }),
      setSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      toggleCameraMode: () => set({ cameraMode: get().cameraMode === 'third' ? 'first' : 'third' }),
      setZone: (currentZone, sub = null) => {
        const st = get();
        if (st.currentZone !== currentZone || st.currentZoneSub !== sub) set({ currentZone, currentZoneSub: sub });
      },
      setPrompt: (prompt) => {
        if (get().prompt !== prompt) set({ prompt });
      },
      setSign: (sign) => set({ sign }),
      setSeated: (seated) => set({ seated }),
      notify: (n) => {
        const id = notifId++;
        set({ notifications: [...get().notifications, { ...n, id }].slice(-4) });
        setTimeout(() => get().dismiss(id), 4500);
      },
      dismiss: (id) => set({ notifications: get().notifications.filter((n) => n.id !== id) }),
      discover: (id) => {
        if (get().discovered.includes(id)) return false;
        set({ discovered: [...get().discovered, id] });
        return true;
      },
    }),
    {
      name: 'srm-life-save-v1',
      partialize: (s) => ({ character: s.character, settings: s.settings, discovered: s.discovered, cameraMode: s.cameraMode }),
    },
  ),
);
