import * as THREE from 'three';

/**
 * Procedural texture generation (canvas based). Generates tileable colour
 * and roughness maps at runtime so the prototype has no copyrighted textures
 * and no download cost. Phase 4 can swap these for compressed KTX2 PBR sets.
 */

const cache = new Map<string, THREE.Texture>();

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(size: number) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function hexToRgb(hex: string) {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  const v = parseInt(clean, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Fills the canvas with per-pixel value noise around a base colour. */
function noiseFill(ctx: CanvasRenderingContext2D, size: number, base: string, amount: number, seed: number, grain = 1) {
  const [r, g, b] = hexToRgb(base);
  const img = ctx.createImageData(size, size);
  const rand = rng(seed);
  // low-frequency layer (tileable by wrapping)
  const cells = 8;
  const grid: number[] = [];
  for (let i = 0; i < cells * cells; i++) grid.push(rand() - 0.5);
  const sample = (x: number, y: number) => {
    const gx = (x / size) * cells;
    const gy = (y / size) * cells;
    const x0 = Math.floor(gx) % cells;
    const y0 = Math.floor(gy) % cells;
    const x1 = (x0 + 1) % cells;
    const y1 = (y0 + 1) % cells;
    const fx = gx - Math.floor(gx);
    const fy = gy - Math.floor(gy);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = grid[y0 * cells + x0] * (1 - sx) + grid[y0 * cells + x1] * sx;
    const c = grid[y1 * cells + x0] * (1 - sx) + grid[y1 * cells + x1] * sx;
    return a * (1 - sy) + c * sy;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = (rand() - 0.5) * amount * grain + sample(x, y) * amount * 1.6;
      const i = (y * size + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, r + n * 255));
      img.data[i + 1] = Math.max(0, Math.min(255, g + n * 255));
      img.data[i + 2] = Math.max(0, Math.min(255, b + n * 255));
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function finish(canvas: HTMLCanvasElement, repeat: [number, number], srgb = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export type TextureKind = 'asphalt' | 'grass' | 'pavers' | 'plaster' | 'concrete' | 'redtile' | 'soil' | 'granite' | 'wood' | 'field';

export function getTexture(kind: TextureKind, repeat: [number, number] = [1, 1]): THREE.Texture {
  const key = `${kind}:${repeat[0]}x${repeat[1]}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const base = cache.get(kind) ?? generate(kind);
  cache.set(kind, base);
  const t = base.clone();
  t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  cache.set(key, t);
  return t;
}

function generate(kind: TextureKind): THREE.Texture {
  const size = kind === 'pavers' || kind === 'redtile' ? 256 : 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d')!;
  switch (kind) {
    case 'asphalt': {
      noiseFill(ctx, size, '#4a4b4e', 0.09, 11, 1.4);
      const rand = rng(5);
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = `rgba(${200 + rand() * 40},${200 + rand() * 40},${200 + rand() * 40},${0.08 + rand() * 0.12})`;
        ctx.fillRect(rand() * size, rand() * size, 1 + rand(), 1 + rand());
      }
      // tar patches
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = `rgba(20,20,22,${0.08 + rand() * 0.08})`;
        ctx.beginPath();
        ctx.ellipse(rand() * size, rand() * size, 10 + rand() * 30, 6 + rand() * 18, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'grass': {
      noiseFill(ctx, size, '#5d7a34', 0.12, 21, 1.2);
      const rand = rng(9);
      for (let i = 0; i < 2600; i++) {
        const g = 90 + rand() * 70;
        ctx.strokeStyle = `rgba(${g * 0.55},${g},${g * 0.35},0.35)`;
        const x = rand() * size;
        const y = rand() * size;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rand() - 0.5) * 3, y - 2 - rand() * 4);
        ctx.stroke();
      }
      // dry patches typical of Chennai lawns
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = `rgba(150,130,80,${0.06 + rand() * 0.06})`;
        ctx.beginPath();
        ctx.ellipse(rand() * size, rand() * size, 15 + rand() * 30, 10 + rand() * 20, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'field': {
      noiseFill(ctx, size, '#6f8a3e', 0.1, 33, 1);
      break;
    }
    case 'soil': {
      noiseFill(ctx, size, '#9a6b47', 0.12, 41, 1.3);
      break;
    }
    case 'pavers': {
      // interlocking concrete pavers (very common on Indian campuses)
      noiseFill(ctx, size, '#9c958b', 0.06, 51);
      const rand = rng(52);
      const tile = size / 8;
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const off = y % 2 ? tile / 2 : 0;
          const shade = 0.88 + rand() * 0.22;
          const tone = rand() < 0.28 ? [164, 104, 86] : [172, 165, 154];
          ctx.fillStyle = `rgb(${Math.round(tone[0] * shade)},${Math.round(tone[1] * shade)},${Math.round(tone[2] * shade)})`;
          ctx.fillRect(x * tile + off + 1, y * tile + 1, tile - 2, tile - 2);
          if (off) ctx.fillRect(-tile / 2 + 1, y * tile + 1, tile - 2, tile - 2);
        }
      }
      // subtle mineral speckle across pavers
      for (let i = 0; i < 700; i++) {
        ctx.fillStyle = rand() < 0.5 ? 'rgba(40,35,30,0.12)' : 'rgba(245,240,232,0.12)';
        ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
      }
      // redraw grout darker
      ctx.strokeStyle = 'rgba(60,55,50,0.6)';
      ctx.lineWidth = 1.5;
      for (let y = 0; y <= 8; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * tile);
        ctx.lineTo(size, y * tile);
        ctx.stroke();
        const off = y % 2 ? tile / 2 : 0;
        for (let x = 0; x <= 8; x++) {
          ctx.beginPath();
          ctx.moveTo(x * tile + off, y * tile);
          ctx.lineTo(x * tile + off, (y + 1) * tile);
          ctx.stroke();
        }
      }
      break;
    }
    case 'plaster': {
      noiseFill(ctx, size, '#d8d0c0', 0.05, 61, 0.8);
      const rand = rng(62);
      // subtle weather streaks
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(90,80,60,${0.015 + rand() * 0.03})`;
        ctx.fillRect(rand() * size, 0, 1 + rand() * 4, size);
      }
      break;
    }
    case 'concrete': {
      noiseFill(ctx, size, '#a9a59e', 0.07, 71, 1.1);
      break;
    }
    case 'granite': {
      noiseFill(ctx, size, '#8b8580', 0.08, 81, 2.2);
      const rand = rng(82);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = rand() < 0.5 ? 'rgba(30,25,25,0.35)' : 'rgba(230,220,210,0.3)';
        ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1 + rand() * 2);
      }
      ctx.strokeStyle = 'rgba(40,35,30,0.5)';
      ctx.strokeRect(0, 0, size, size);
      break;
    }
    case 'redtile': {
      noiseFill(ctx, size, '#9c5a40', 0.06, 91);
      ctx.strokeStyle = 'rgba(60,30,20,0.6)';
      ctx.lineWidth = 2;
      const t = size / 4;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * t);
        ctx.lineTo(size, i * t);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i * t, 0);
        ctx.lineTo(i * t, size);
        ctx.stroke();
      }
      break;
    }
    case 'wood': {
      noiseFill(ctx, size, '#8a5a35', 0.05, 101);
      const rand = rng(102);
      for (let y = 0; y < size; y += 2) {
        ctx.fillStyle = `rgba(50,28,12,${0.05 + rand() * 0.12})`;
        ctx.fillRect(0, y + Math.sin(y * 0.1) * 2, size, 1);
      }
      break;
    }
  }
  return finish(c, [1, 1]);
}

/** Road texture with lane markings baked in (one tile = 10m of road). */
export function getRoadTexture(lanes: number, hasMedian: boolean, lengthRepeat: number): THREE.Texture {
  const key = `road:${lanes}:${hasMedian}:${lengthRepeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const w = 256;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  // reuse asphalt
  const asphalt = makeCanvas(256);
  noiseFill(asphalt.getContext('2d')!, 256, '#47484b', 0.09, 12, 1.4);
  ctx.drawImage(asphalt, 0, 0, w, 256);
  ctx.drawImage(asphalt, 0, 256, w, 256);
  // edge lines (white)
  ctx.fillStyle = 'rgba(235,235,225,0.85)';
  ctx.fillRect(6, 0, 5, h);
  ctx.fillRect(w - 11, 0, 5, h);
  if (!hasMedian) {
    // centre dashed line
    ctx.fillStyle = 'rgba(240,240,230,0.85)';
    for (let y = 0; y < h; y += 128) ctx.fillRect(w / 2 - 3, y + 16, 6, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, lengthRepeat);
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}

/** Dedicated 3-lane + paved shoulder one-way National Highway 32 (GST Road) carriageway texture with directional arrows. */
export function getHighwayCarriagewayTexture(direction: 'NE' | 'SW', lengthRepeat: number): THREE.Texture {
  const key = `nh32:${direction}:${lengthRepeat}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const asphalt = makeCanvas(256);
  noiseFill(asphalt.getContext('2d')!, 256, '#393c42', 0.08, 17, 1.3);
  ctx.drawImage(asphalt, 0, 0, w, 256);
  ctx.drawImage(asphalt, 0, 256, w, 256);

  // Outer paved shoulder (slightly lighter weathered asphalt on outer edge)
  const shoulderW = 58;
  const innerRight = direction === 'NE'; // NE carriageway is NW of median -> median is on its RIGHT (+X in local plane!)
  const shoulderX = innerRight ? 0 : w - shoulderW;
  const medianEdgeX = innerRight ? w - 12 : 6;
  const outerLineX = innerRight ? shoulderW : w - shoulderW - 6;

  ctx.fillStyle = 'rgba(120, 122, 126, 0.22)';
  ctx.fillRect(shoulderX, 0, shoulderW, h);

  // Solid yellow median-side edge line & solid white shoulder edge line
  ctx.fillStyle = '#eab308';
  ctx.fillRect(medianEdgeX, 0, 6, h);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(outerLineX, 0, 6, h);

  // 2 dashed white lane dividers separating 3 full highway traffic lanes
  const driveStart = innerRight ? shoulderW + 6 : 12;
  const driveW = w - shoulderW - 18;
  const laneW = driveW / 3;
  ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
  for (const li of [1, 2]) {
    const lx = driveStart + li * laneW - 3;
    for (let y = 12; y < h; y += 96) {
      ctx.fillRect(lx, y, 6, 48);
    }
  }

  // Painted white directional arrows in center of each of the 3 lanes
  ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  for (let li = 0; li < 3; li++) {
    const cx = driveStart + (li + 0.5) * laneW;
    const cy = 256;
    const sgn = direction === 'NE' ? -1 : 1; // -Y in UV points along +length of rotated carriageway
    ctx.beginPath();
    ctx.moveTo(cx, cy + sgn * 48);
    ctx.lineTo(cx - 18, cy + sgn * 10);
    ctx.lineTo(cx - 7, cy + sgn * 10);
    ctx.lineTo(cx - 7, cy - sgn * 42);
    ctx.lineTo(cx + 7, cy - sgn * 42);
    ctx.lineTo(cx + 7, cy + sgn * 10);
    ctx.lineTo(cx + 18, cy + sgn * 10);
    ctx.closePath();
    ctx.fill();
  }

  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, lengthRepeat);
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}

/** Signboard texture with text. */
export function makeSignTexture(lines: string[], opts: { bg?: string; fg?: string; accent?: string; w?: number; h?: number } = {}) {
  const w = opts.w ?? 1024;
  const h = opts.h ?? 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = opts.bg ?? '#0f2a5c';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = opts.accent ?? '#f5c542';
  ctx.fillRect(0, h - 22, w, 22);
  ctx.fillStyle = opts.fg ?? '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((line, i) => {
    const size = i === 0 ? Math.min(96, (w * 1.18) / Math.max(8, line.length)) : Math.min(50, (w * 1.35) / Math.max(12, line.length));
    ctx.font = `${i === 0 ? '700' : '500'} ${size}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(line, w / 2, (h - 22) * ((i + 1) / (n + 1)), w - 48);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
