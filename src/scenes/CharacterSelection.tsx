import { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { HumanModel } from '../components/Character/HumanModel';
import { SkyAndLighting } from '../components/Environment/SkyAndLighting';
import { resetRuntimeState, type AnimState } from '../game/GameManager';
import {
  CLOTH_COLORS,
  DEFAULT_FEMALE,
  DEFAULT_MALE,
  HAIR_COLORS,
  PANTS_COLORS,
  SHOE_COLORS,
  SKIN_TONES,
  useGameStore,
  type CharacterConfig,
  type Gender,
  type HairStyle,
  type ShirtStyle,
} from '../store/gameStore';

const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Short' },
  { id: 'side', label: 'Side Part' },
  { id: 'buzz', label: 'Buzz' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'long', label: 'Long' },
  { id: 'bun', label: 'Top Bun' },
];

const SHIRT_STYLES: { id: ShirtStyle; label: string }[] = [
  { id: 'shirt', label: 'Collared' },
  { id: 'tshirt', label: 'T-Shirt' },
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'kurta', label: 'Kurta' },
];

function SwatchRow({
  label,
  colors,
  value,
  onChange,
}: {
  label: string;
  colors: string[];
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <div>
      <div className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">{label}</div>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            style={{ backgroundColor: c }}
            className={`h-6 w-6 rounded-full border-2 transition ${
              value.toLowerCase() === c.toLowerCase()
                ? 'scale-110 border-amber-400 ring-2 ring-amber-400/40'
                : 'border-white/25 hover:scale-105'
            }`}
            aria-label={`${label} ${c}`}
          />
        ))}
      </div>
    </div>
  );
}

export function CharacterSelection() {
  const character = useGameStore((s) => s.character);
  const setCharacter = useGameStore((s) => s.setCharacter);
  const setScreen = useGameStore((s) => s.setScreen);

  // Keep independent customization drafts for both Male & Female previews so both models are visible side-by-side
  const [maleDraft, setMaleDraft] = useState<CharacterConfig>(
    character.gender === 'male' ? character : DEFAULT_MALE,
  );
  const [femaleDraft, setFemaleDraft] = useState<CharacterConfig>(
    character.gender === 'female' ? character : DEFAULT_FEMALE,
  );
  const [previewAnim, setPreviewAnim] = useState<AnimState>('idle');
  const [yaw, setYaw] = useState(Math.PI); // face camera (+Z)
  const dragX = useRef<number | null>(null);

  const activeGender: Gender = character.gender;

  const updateActive = (patch: Partial<CharacterConfig>) => {
    const next = { ...character, ...patch };
    setCharacter(next);
    if (next.gender === 'male') setMaleDraft(next);
    else setFemaleDraft(next);
  };

  const selectGender = (g: Gender) => {
    const chosen = g === 'male' ? { ...maleDraft, gender: 'male' as const } : { ...femaleDraft, gender: 'female' as const };
    setCharacter(chosen);
  };

  const handleStartExploring = () => {
    resetRuntimeState();
    setScreen('playing');
  };

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#0b1220] text-slate-100 select-none lg:flex-row">
      {/* Left / Main 3D Dual-Character Studio Stage */}
      <div
        className="relative flex-1 cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          dragX.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          dragX.current = e.clientX;
          setYaw((y) => y + dx * 0.012);
        }}
        onPointerUp={() => {
          dragX.current = null;
        }}
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
          camera={{ fov: 40, position: [0, 1.35, 4.15] }}
        >
          <Suspense fallback={null}>
            <SkyAndLighting followPlayer={false} />
            {/* Studio Plinth */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
              <planeGeometry args={[80, 80]} />
              <meshStandardMaterial color="#586c46" roughness={0.95} />
            </mesh>

            {/* Male Preview Pedestal (Left) */}
            <group
              position={[activeGender === 'male' ? -0.38 : -0.82, 0, activeGender === 'male' ? 0.35 : -0.32]}
              onClick={(e) => {
                e.stopPropagation();
                selectGender('male');
              }}
            >
              <mesh position={[0, 0.03, 0]} receiveShadow>
                <cylinderGeometry args={[0.52, 0.56, 0.06, 32]} />
                <meshStandardMaterial
                  color={activeGender === 'male' ? '#d4a638' : '#4a5260'}
                  roughness={0.5}
                />
              </mesh>
              <group position={[0, 0.06, 0]} rotation={[0, activeGender === 'male' ? yaw : Math.PI - 0.25, 0]}>
                <HumanModel
                  config={maleDraft}
                  driver="preview"
                  previewAnim={activeGender === 'male' ? previewAnim : 'idle'}
                />
              </group>
            </group>

            {/* Female Preview Pedestal (Right) */}
            <group
              position={[activeGender === 'female' ? 0.38 : 0.82, 0, activeGender === 'female' ? 0.35 : -0.32]}
              onClick={(e) => {
                e.stopPropagation();
                selectGender('female');
              }}
            >
              <mesh position={[0, 0.03, 0]} receiveShadow>
                <cylinderGeometry args={[0.52, 0.56, 0.06, 32]} />
                <meshStandardMaterial
                  color={activeGender === 'female' ? '#d4a638' : '#4a5260'}
                  roughness={0.5}
                />
              </mesh>
              <group position={[0, 0.06, 0]} rotation={[0, activeGender === 'female' ? yaw : Math.PI + 0.25, 0]}>
                <HumanModel
                  config={femaleDraft}
                  driver="preview"
                  previewAnim={activeGender === 'female' ? previewAnim : 'idle'}
                />
              </group>
            </group>
          </Suspense>
        </Canvas>

        {/* Top bar on 3D Stage */}
        <div className="pointer-events-none absolute top-4 right-4 left-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen('menu')}
            className="pointer-events-auto rounded-xl border border-white/15 bg-slate-950/75 px-4 py-2 text-xs font-bold text-slate-200 backdrop-blur transition hover:border-amber-400/60"
          >
            ← Main Menu
          </button>

          {/* Animation preview selector */}
          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/15 bg-slate-950/75 p-1 backdrop-blur">
            {(['idle', 'walk', 'run'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setPreviewAnim(a)}
                className={`rounded-lg px-3 py-1 text-[11px] font-bold uppercase transition ${
                  previewAnim === a ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/70 px-3.5 py-1 text-[11px] text-slate-300 backdrop-blur">
          Click either character or drag horizontally to rotate
        </div>
      </div>

      {/* Right Customization Sidebar */}
      <div className="flex w-full flex-col justify-between border-t border-white/10 bg-slate-950/95 p-5 sm:p-6 lg:w-[420px] lg:border-t-0 lg:border-l">
        <div className="space-y-4 overflow-y-auto pr-1">
          <div>
            <div className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">Student Avatar</div>
            <h2 className="text-xl font-extrabold text-white">Select & Customize Character</h2>
          </div>

          {/* Character Type Selector (Male / Female) */}
          <div className="grid grid-cols-2 gap-2.5">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => selectGender(g)}
                className={`rounded-xl border py-2.5 text-xs font-extrabold tracking-wider uppercase transition ${
                  activeGender === g
                    ? 'border-amber-400 bg-amber-400/18 text-amber-200'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {g === 'male' ? 'Male Student' : 'Female Student'}
              </button>
            ))}
          </div>

          {/* Skin Tone */}
          <SwatchRow
            label="Skin Tone"
            colors={SKIN_TONES}
            value={character.skin}
            onChange={(skin) => updateActive({ skin })}
          />

          {/* Hairstyle */}
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">Hairstyle</div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {HAIR_STYLES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => updateActive({ hairStyle: h.id })}
                  className={`rounded-lg border py-1.5 text-xs font-semibold transition ${
                    character.hairStyle === h.id
                      ? 'border-amber-400 bg-amber-400/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hair Colour */}
          <SwatchRow
            label="Hair Colour"
            colors={HAIR_COLORS}
            value={character.hairColor}
            onChange={(hairColor) => updateActive({ hairColor })}
          />

          {/* Shirt Style */}
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">Outfit Top</div>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {SHIRT_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => updateActive({ shirtStyle: s.id })}
                  className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                    character.shirtStyle === s.id
                      ? 'border-amber-400 bg-amber-400/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shirt, Trousers & Shoes Colours */}
          <SwatchRow
            label="Shirt Colour"
            colors={CLOTH_COLORS}
            value={character.shirtColor}
            onChange={(shirtColor) => updateActive({ shirtColor })}
          />

          <SwatchRow
            label="Trousers"
            colors={PANTS_COLORS}
            value={character.pantsColor}
            onChange={(pantsColor) => updateActive({ pantsColor })}
          />

          <SwatchRow
            label="Shoes"
            colors={SHOE_COLORS}
            value={character.shoeColor}
            onChange={(shoeColor) => updateActive({ shoeColor })}
          />
        </div>

        {/* Bottom CTA */}
        <div className="mt-4 flex gap-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => {
              const def = activeGender === 'male' ? DEFAULT_MALE : DEFAULT_FEMALE;
              updateActive(def);
            }}
            className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-3 text-xs font-semibold text-slate-300 transition hover:bg-white/10"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleStartExploring}
            className="flex-1 rounded-xl bg-amber-400 py-3 text-sm font-black tracking-wider text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300"
          >
            START EXPLORING →
          </button>
        </div>
      </div>
    </div>
  );
}
