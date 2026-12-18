import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { HumanModel } from '../components/Character/HumanModel';
import { SkyAndLighting } from '../components/Environment/SkyAndLighting';
import { resetRuntimeState, type AnimState } from '../game/GameManager';
import {
  CLOTH_COLORS,
  HAIR_COLORS,
  PANTS_COLORS,
  SHOE_COLORS,
  SKIN_TONES,
  useGameStore,
  type BackpackStyle,
  type BottomStyle,
  type BuildPreset,
  type EyeShape,
  type EyebrowStyle,
  type FacePreset,
  type FacialDetail,
  type FootwearStyle,
  type GlassesStyle,
  type HairStyle,
  type HeightPreset,
  type NeckAccessory,
  type TopStyle,
  type WatchStyle,
} from '../store/gameStore';

type StudioTab = 'face' | 'hair' | 'clothing' | 'footwear' | 'accessories' | 'body';

function StudioCameraRig({ zoomHead }: { zoomHead: boolean }) {
  const camera = useThree((s) => s.camera);
  const targetPos = useRef(new THREE.Vector3(0, 1.05, 3.1));
  const lookTarget = useRef(new THREE.Vector3(0, 0.96, 0));

  useEffect(() => {
    if (zoomHead) {
      targetPos.current.set(0, 1.56, 1.25);
      lookTarget.current.set(0, 1.52, 0);
    } else {
      targetPos.current.set(0, 1.05, 3.15);
      lookTarget.current.set(0, 0.94, 0);
    }
  }, [zoomHead]);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-8 * Math.min(dt, 0.05));
    camera.position.lerp(targetPos.current, k);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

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

function OptionGrid<T extends string>({
  label,
  options,
  value,
  cols = 3,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  cols?: 2 | 3 | 4;
  onChange: (v: T) => void;
}) {
  const gridCls = cols === 2 ? 'grid-cols-2' : cols === 4 ? 'grid-cols-4' : 'grid-cols-3';
  return (
    <div>
      <div className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">{label}</div>
      <div className={`mt-1.5 grid ${gridCls} gap-1.5`}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
              value === o.id
                ? 'border-amber-400 bg-amber-400/18 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CharacterSelection() {
  const character = useGameStore((s) => s.character);
  const setCharacter = useGameStore((s) => s.setCharacter);
  const randomizeCharacter = useGameStore((s) => s.randomizeCharacter);
  const resetCharacter = useGameStore((s) => s.resetCharacter);
  const setScreen = useGameStore((s) => s.setScreen);
  const returnToPlay = useGameStore((s) => s.returnToPlayFromStudio);

  const [tab, setTab] = useState<StudioTab>('face');
  const [previewAnim, setPreviewAnim] = useState<AnimState>('idle');
  const [yaw, setYaw] = useState(Math.PI);
  const [savedBanner, setSavedBanner] = useState(false);
  const dragX = useRef<number | null>(null);

  const handleSave = () => {
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  const handleContinue = () => {
    if (!returnToPlay) resetRuntimeState();
    setScreen('playing');
  };

  const tabs: { id: StudioTab; label: string }[] = [
    { id: 'face', label: 'Face' },
    { id: 'hair', label: 'Hair' },
    { id: 'clothing', label: 'Clothing' },
    { id: 'footwear', label: 'Footwear' },
    { id: 'accessories', label: 'Accessories' },
    { id: 'body', label: 'Body' },
  ];

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#0b1220] text-slate-100 select-none lg:flex-row">
      {/* Left Large Real-Time 3D Character Studio Viewport */}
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
          dpr={[1, 1.85]}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
          camera={{ fov: 40, position: [0, 1.05, 3.15] }}
        >
          <Suspense fallback={null}>
            <StudioCameraRig zoomHead={tab === 'face'} />
            <SkyAndLighting followPlayer={false} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
              <planeGeometry args={[80, 80]} />
              <meshStandardMaterial color="#485d3c" roughness={0.95} />
            </mesh>
            {/* Turntable Pedestal */}
            <mesh position={[0, 0.03, 0]} receiveShadow>
              <cylinderGeometry args={[0.68, 0.75, 0.06, 40]} />
              <meshStandardMaterial color="#2b3340" roughness={0.45} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.062, 0]}>
              <ringGeometry args={[0.62, 0.66, 40]} />
              <meshBasicMaterial color="#f5c542" side={THREE.DoubleSide} />
            </mesh>

            <group position={[0, 0.06, 0]} rotation={[0, yaw, 0]}>
              <HumanModel config={character} driver="preview" customAnim={previewAnim} />
            </group>
          </Suspense>
        </Canvas>

        {/* Studio Top Controls */}
        <div className="pointer-events-none absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setScreen(returnToPlay ? 'playing' : 'menu')}
            className="pointer-events-auto rounded-xl border border-white/15 bg-slate-950/80 px-4 py-2 text-xs font-bold text-slate-200 backdrop-blur transition hover:border-amber-400/60"
          >
            ← {returnToPlay ? 'Back to Campus' : 'Main Menu'}
          </button>

          {/* Skeletal Animation Preview Strip */}
          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/15 bg-slate-950/80 p-1 backdrop-blur">
            {(
              [
                ['idle', 'Idle'],
                ['walk', 'Walk'],
                ['sprint', 'Sprint'],
                ['wave', 'Wave'],
                ['talk', 'Talk'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPreviewAnim(id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                  previewAnim === id ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {savedBanner && (
          <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 rounded-full border border-emerald-400/50 bg-slate-950/90 px-4 py-1.5 text-xs font-bold text-emerald-300 shadow-xl">
            Character Appearance Saved!
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/75 px-3.5 py-1 text-[11px] text-slate-300 backdrop-blur">
          Drag horizontally to rotate 360° • Rigged glTF 2.0 Student Avatar
        </div>
      </div>

      {/* Right Full Customization Studio Panel */}
      <div className="flex h-[52vh] w-full flex-col justify-between border-t border-white/10 bg-slate-950/95 p-5 lg:h-full lg:w-[460px] lg:border-t-0 lg:border-l">
        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold tracking-widest text-amber-400 uppercase">SRM LIFE 2.0  •  CHARACTER STUDIO</div>
              <h2 className="text-lg font-extrabold text-white">Customize Student Avatar</h2>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => randomizeCharacter()}
                className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-300 transition hover:bg-amber-400/20"
              >
                Randomize
              </button>
              <button
                type="button"
                onClick={() => resetCharacter()}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Primary Student Category (Male / Female) */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setCharacter({ gender: g })}
                className={`rounded-xl border py-2 text-xs font-extrabold tracking-wider uppercase transition ${
                  character.gender === g
                    ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {g === 'male' ? 'Male Student' : 'Female Student'}
              </button>
            ))}
          </div>

          {/* 6 Category Tabs */}
          <div className="mt-3 grid grid-cols-6 gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg py-1.5 text-[10px] font-bold tracking-wide uppercase transition ${
                  tab === t.id ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Active Category Options */}
          <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
            {tab === 'face' && (
              <>
                <SwatchRow
                  label="Skin Tone"
                  colors={SKIN_TONES}
                  value={character.skin}
                  onChange={(skin) => setCharacter({ skin })}
                />
                <OptionGrid<FacePreset>
                  label="Face Structure Preset"
                  cols={4}
                  value={character.facePreset}
                  onChange={(facePreset) => setCharacter({ facePreset })}
                  options={[
                    { id: 'classic', label: 'Classic' },
                    { id: 'sharp', label: 'Sharp' },
                    { id: 'soft', label: 'Soft' },
                    { id: 'round', label: 'Round' },
                  ]}
                />
                <OptionGrid<EyeShape>
                  label="Eye Shape"
                  cols={4}
                  value={character.eyeShape}
                  onChange={(eyeShape) => setCharacter({ eyeShape })}
                  options={[
                    { id: 'almond', label: 'Almond' },
                    { id: 'round', label: 'Round' },
                    { id: 'hooded', label: 'Hooded' },
                    { id: 'upturned', label: 'Upturned' },
                  ]}
                />
                <OptionGrid<EyebrowStyle>
                  label="Eyebrow Style"
                  cols={4}
                  value={character.eyebrowStyle}
                  onChange={(eyebrowStyle) => setCharacter({ eyebrowStyle })}
                  options={[
                    { id: 'natural', label: 'Natural' },
                    { id: 'arched', label: 'Arched' },
                    { id: 'thick', label: 'Thick' },
                    { id: 'straight', label: 'Straight' },
                  ]}
                />
                <OptionGrid<FacialDetail>
                  label="Facial Details"
                  cols={3}
                  value={character.facialDetail}
                  onChange={(facialDetail) => setCharacter({ facialDetail })}
                  options={[
                    { id: 'none', label: 'Clean' },
                    { id: 'bindi', label: 'Bindi' },
                    { id: 'freckles', label: 'Freckles' },
                    { id: 'stubble', label: 'Stubble' },
                    { id: 'moustache', label: 'Moustache' },
                  ]}
                />
              </>
            )}

            {tab === 'hair' && (
              <>
                <OptionGrid<HairStyle>
                  label="Hairstyle (Short, Medium, Long & Curly)"
                  cols={3}
                  value={character.hairStyle}
                  onChange={(hairStyle) => setCharacter({ hairStyle })}
                  options={[
                    { id: 'short', label: 'Short Crop' },
                    { id: 'side', label: 'Side Part' },
                    { id: 'buzz', label: 'Buzz Cut' },
                    { id: 'mediumWavy', label: 'Medium Wavy' },
                    { id: 'bob', label: 'Classic Bob' },
                    { id: 'long', label: 'Long Straight' },
                    { id: 'ponytail', label: 'Ponytail' },
                    { id: 'bun', label: 'Top Bun' },
                    { id: 'curlyCrop', label: 'Curly Short' },
                    { id: 'curlyLong', label: 'Curly Long' },
                  ]}
                />
                <SwatchRow
                  label="Hair Colour"
                  colors={HAIR_COLORS}
                  value={character.hairColor}
                  onChange={(hairColor) => setCharacter({ hairColor })}
                />
              </>
            )}

            {tab === 'clothing' && (
              <>
                <OptionGrid<TopStyle>
                  label="Top Outfit"
                  cols={3}
                  value={character.topStyle}
                  onChange={(topStyle) => setCharacter({ topStyle })}
                  options={[
                    { id: 'tshirt', label: 'T-Shirt' },
                    { id: 'oversized', label: 'Oversized' },
                    { id: 'hoodie', label: 'Hoodie' },
                    { id: 'shirt', label: 'Casual Shirt' },
                    { id: 'sweatshirt', label: 'Sweatshirt' },
                  ]}
                />
                <SwatchRow
                  label="Top Colour"
                  colors={CLOTH_COLORS}
                  value={character.shirtColor}
                  onChange={(shirtColor) => setCharacter({ shirtColor })}
                />
                <OptionGrid<BottomStyle>
                  label="Bottoms"
                  cols={4}
                  value={character.bottomStyle}
                  onChange={(bottomStyle) => setCharacter({ bottomStyle })}
                  options={[
                    { id: 'jeans', label: 'Jeans' },
                    { id: 'joggers', label: 'Joggers' },
                    { id: 'trousers', label: 'Trousers' },
                    { id: 'shorts', label: 'Shorts' },
                  ]}
                />
                <SwatchRow
                  label="Bottom Colour"
                  colors={PANTS_COLORS}
                  value={character.pantsColor}
                  onChange={(pantsColor) => setCharacter({ pantsColor })}
                />
              </>
            )}

            {tab === 'footwear' && (
              <>
                <OptionGrid<FootwearStyle>
                  label="Footwear Type"
                  cols={2}
                  value={character.footwearStyle}
                  onChange={(footwearStyle) => setCharacter({ footwearStyle })}
                  options={[
                    { id: 'sneakers', label: 'Sneakers' },
                    { id: 'casual', label: 'Casual Shoes' },
                    { id: 'sports', label: 'Sports Runners' },
                    { id: 'sandals', label: 'Sandals' },
                  ]}
                />
                <SwatchRow
                  label="Footwear Colour"
                  colors={SHOE_COLORS}
                  value={character.shoeColor}
                  onChange={(shoeColor) => setCharacter({ shoeColor })}
                />
              </>
            )}

            {tab === 'accessories' && (
              <>
                <OptionGrid<GlassesStyle>
                  label="Eyewear"
                  cols={4}
                  value={character.glasses}
                  onChange={(glasses) => setCharacter({ glasses })}
                  options={[
                    { id: 'none', label: 'None' },
                    { id: 'wayfarer', label: 'Wayfarer' },
                    { id: 'roundWire', label: 'Round Wire' },
                    { id: 'aviator', label: 'Aviator' },
                  ]}
                />
                <OptionGrid<BackpackStyle>
                  label="Backpack"
                  cols={3}
                  value={character.backpack}
                  onChange={(backpack) => setCharacter({ backpack })}
                  options={[
                    { id: 'none', label: 'None' },
                    { id: 'daypack', label: 'Daypack' },
                    { id: 'laptopBag', label: 'Laptop Pack' },
                  ]}
                />
                <OptionGrid<WatchStyle>
                  label="Wristwatch"
                  cols={3}
                  value={character.watch}
                  onChange={(watch) => setCharacter({ watch })}
                  options={[
                    { id: 'none', label: 'None' },
                    { id: 'analog', label: 'Analog' },
                    { id: 'smartwatch', label: 'Smartwatch' },
                  ]}
                />
                <OptionGrid<NeckAccessory>
                  label="Neck Accessory"
                  cols={3}
                  value={character.neckAccessory}
                  onChange={(neckAccessory) => setCharacter({ neckAccessory })}
                  options={[
                    { id: 'none', label: 'None' },
                    { id: 'headphones', label: 'Headphones' },
                    { id: 'scarf', label: 'Scarf' },
                  ]}
                />
                <button
                  type="button"
                  onClick={() => setCharacter({ idCard: !character.idCard })}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                    character.idCard
                      ? 'border-amber-400 bg-amber-400/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  <span>SRM Student ID Card Lanyard</span>
                  <span className="font-extrabold text-amber-300">{character.idCard ? 'EQUIPPED' : 'OFF'}</span>
                </button>
              </>
            )}

            {tab === 'body' && (
              <>
                <OptionGrid<HeightPreset>
                  label="Height Preset"
                  cols={3}
                  value={character.heightPreset}
                  onChange={(heightPreset) => setCharacter({ heightPreset })}
                  options={[
                    { id: 'compact', label: 'Compact' },
                    { id: 'average', label: 'Average' },
                    { id: 'tall', label: 'Tall' },
                  ]}
                />
                <OptionGrid<BuildPreset>
                  label="Build Preset"
                  cols={3}
                  value={character.buildPreset}
                  onChange={(buildPreset) => setCharacter({ buildPreset })}
                  options={[
                    { id: 'lean', label: 'Lean' },
                    { id: 'athletic', label: 'Athletic' },
                    { id: 'broad', label: 'Broad' },
                  ]}
                />
                <div>
                  <div className="flex justify-between text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                    <span>Frame Proportion</span>
                    <span className="font-mono text-amber-300">{Math.round((character.proportion || 1) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.94}
                    max={1.08}
                    step={0.01}
                    value={character.proportion || 1}
                    onChange={(e) => setCharacter({ proportion: Number(e.target.value) })}
                    className="mt-2 w-full accent-amber-400"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Save & Continue Footer */}
        <div className="mt-3 flex gap-2 border-t border-white/10 pt-3.5">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-xs font-bold text-white transition hover:border-emerald-400/60 hover:bg-emerald-500/10"
          >
            Save Character
          </button>
          <button
            type="button"
            onClick={handleContinue}
            className="flex-1 rounded-xl bg-amber-400 py-3 text-xs font-black tracking-wider text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300 sm:text-sm"
          >
            CONTINUE TO CAMPUS →
          </button>
        </div>
      </div>
    </div>
  );
}
