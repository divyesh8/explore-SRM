import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Static geometry builder.
 *
 * Building generators describe architecture as boxes / cylinders / custom
 * geometry with a material key. The builder bakes world-space UVs (so
 * textures tile at a consistent real-world scale), then merges everything
 * that shares a material into ONE mesh. A complete building therefore costs
 * ~10 draw calls instead of hundreds. Colliders are collected alongside.
 */

export type MatKey =
  | 'plaster' | 'plasterAlt' | 'paint' | 'paintBlue' | 'granite' | 'terracotta' | 'trim' | 'glass'
  | 'steel' | 'darkSteel' | 'wood' | 'concrete' | 'black' | 'greenboard' | 'whiteboard'
  | 'redtile' | 'pavers' | 'kerb' | 'grass' | 'lamp' | 'fabricBlue' | 'plastic' | 'tank'
  | 'brick' | 'asphalt' | 'soil' | 'yellow' | 'chrome' | 'cream';

export interface ColliderDef {
  position: [number, number, number];
  half: [number, number, number];
  rotation?: [number, number, number];
  soft?: boolean;
}

export interface BuiltMesh {
  mat: MatKey;
  geometry: THREE.BufferGeometry;
}

export interface Opening {
  /** distance along the wall from its start to the opening centre */
  at: number;
  w: number;
  bottom: number;
  top: number;
  kind: 'window' | 'door' | 'open';
}

const TEX_SCALE: Partial<Record<MatKey, number>> = {
  plaster: 3, plasterAlt: 3, paint: 3, paintBlue: 3, granite: 1.2, concrete: 2.5, pavers: 2.4, redtile: 1.6,
  wood: 1.2, brick: 1.5, asphalt: 6, grass: 5, soil: 5, kerb: 1.5,
};

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const s = new THREE.Vector3(1, 1, 1);
const p = new THREE.Vector3();

/** Box geometry with UVs scaled to world size. */
function worldBox(w: number, h: number, d: number, texScale: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  // face order: +x, -x, +y, -y, +z, -z (4 verts each)
  const dims: [number, number][] = [
    [d, h], [d, h], [w, d], [w, d], [w, h], [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    const [du, dv] = dims[f];
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, (uv.getX(i) * du) / texScale, (uv.getY(i) * dv) / texScale);
    }
  }
  return g;
}

export class Builder {
  private groups = new Map<MatKey, THREE.BufferGeometry[]>();
  colliders: ColliderDef[] = [];

  add(geometry: THREE.BufferGeometry, mat: MatKey, matrix?: THREE.Matrix4) {
    let g = geometry;
    if (!g.index) g = g; // keep
    if (matrix) g.applyMatrix4(matrix);
    // normalise attribute set for merging
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') g.deleteAttribute(key);
    }
    const nonIndexed = g.index ? g.toNonIndexed() : g;
    const list = this.groups.get(mat) ?? [];
    list.push(nonIndexed);
    this.groups.set(mat, list);
  }

  /** Axis-aligned (optionally Y-rotated) box defined by centre + size. */
  box(
    cx: number, cy: number, cz: number,
    w: number, h: number, d: number,
    mat: MatKey,
    opts: { rotY?: number; rotX?: number; rotZ?: number; collide?: boolean; soft?: boolean } = {},
  ) {
    const g = worldBox(w, h, d, TEX_SCALE[mat] ?? 1);
    e.set(opts.rotX ?? 0, opts.rotY ?? 0, opts.rotZ ?? 0);
    q.setFromEuler(e);
    m4.compose(p.set(cx, cy, cz), q, s);
    this.add(g, mat, m4);
    if (opts.collide) {
      this.colliders.push({
        position: [cx, cy, cz],
        half: [w / 2, h / 2, d / 2],
        rotation: opts.rotX || opts.rotY || opts.rotZ ? [opts.rotX ?? 0, opts.rotY ?? 0, opts.rotZ ?? 0] : undefined,
        soft: opts.soft,
      });
    }
  }

  /** Box from min/max corners. */
  boxMinMax(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, mat: MatKey, collide = false) {
    this.box((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1), mat, { collide });
  }

  cyl(
    cx: number, cy: number, cz: number,
    rTop: number, rBot: number, h: number,
    mat: MatKey,
    opts: { segments?: number; rotX?: number; rotZ?: number; rotY?: number; collide?: boolean; soft?: boolean } = {},
  ) {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, opts.segments ?? 12);
    e.set(opts.rotX ?? 0, opts.rotY ?? 0, opts.rotZ ?? 0);
    q.setFromEuler(e);
    m4.compose(p.set(cx, cy, cz), q, s);
    this.add(g, mat, m4);
    if (opts.collide) {
      const r = Math.max(rTop, rBot);
      this.colliders.push({ position: [cx, cy, cz], half: [r * 0.85, h / 2, r * 0.85], soft: opts.soft });
    }
  }

  collider(c: ColliderDef) {
    this.colliders.push(c);
  }

  /**
   * Axis-aligned wall from (x1,z1) to (x2,z2) with openings.
   * Windows get glass panes + frames + sunshade; doors/open are left empty.
   */
  wall(
    x1: number, z1: number, x2: number, z2: number,
    y: number, h: number, t: number,
    mat: MatKey,
    openings: Opening[] = [],
    opts: { chajja?: boolean; frame?: MatKey; collide?: boolean } = {},
  ) {
    const alongX = Math.abs(z2 - z1) < 1e-6;
    const L = alongX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const sx = alongX ? Math.sign(x2 - x1) || 1 : 0;
    const sz = alongX ? 0 : Math.sign(z2 - z1) || 1;
    const collide = opts.collide ?? true;
    const frame = opts.frame ?? 'trim';

    const seg = (a: number, b: number, yb: number, yt: number, m: MatKey = mat, thick = t, col = collide) => {
      if (b - a < 0.005 || yt - yb < 0.005) return;
      const mid = (a + b) / 2;
      const cx = x1 + sx * mid;
      const cz = z1 + sz * mid;
      const len = b - a;
      this.box(cx, (yb + yt) / 2, cz, alongX ? len : thick, yt - yb, alongX ? thick : len, m, { collide: col });
    };

    const sorted = [...openings].sort((a, b) => a.at - b.at);
    let cursor = 0;
    for (const o of sorted) {
      const a = Math.max(0, o.at - o.w / 2);
      const b = Math.min(L, o.at + o.w / 2);
      seg(cursor, a, y, y + h);
      if (o.bottom > 0) seg(a, b, y, y + o.bottom);
      if (o.top < h) seg(a, b, y + o.top, y + h);
      if (o.kind === 'window') {
        // glass pane (collidable) + frame + mullion
        seg(a, b, y + o.bottom, y + o.top, 'glass', 0.04, collide);
        const fw = 0.07;
        seg(a, a + fw, y + o.bottom, y + o.top, frame, t + 0.04, false);
        seg(b - fw, b, y + o.bottom, y + o.top, frame, t + 0.04, false);
        seg(a, b, y + o.bottom, y + o.bottom + fw, frame, t + 0.06, false);
        seg(a, b, y + o.top - fw, y + o.top, frame, t + 0.04, false);
        seg((a + b) / 2 - 0.03, (a + b) / 2 + 0.03, y + o.bottom, y + o.top, frame, 0.08, false);
        if (opts.chajja) {
          // sunshade slab projecting on both faces (typical of South Indian buildings)
          seg(a - 0.15, b + 0.15, y + o.top + 0.05, y + o.top + 0.13, 'trim', t + 1.1, false);
        }
      } else if (o.kind === 'door') {
        // door frame
        const fw = 0.08;
        seg(a, a + fw, y, y + o.top, 'wood', t + 0.05, false);
        seg(b - fw, b, y, y + o.top, 'wood', t + 0.05, false);
        seg(a, b, y + o.top - fw, y + o.top, 'wood', t + 0.05, false);
      }
      cursor = b;
    }
    seg(cursor, L, y, y + h);
  }

  /** Staircase flight with visual steps and a smooth ramp collider. */
  stairs(opts: {
    x: number; z: number; // bottom nosing start (the low edge)
    y: number; rise: number; run: number; steps: number;
    width: number;
    dir: '+x' | '-x' | '+z' | '-z';
    mat?: MatKey;
    solid?: boolean;
  }) {
    const { x, z, y, rise, run, steps, width, dir } = opts;
    const mat = opts.mat ?? 'granite';
    const tread = run / steps;
    const riser = rise / steps;
    const ax = dir === '+x' ? 1 : dir === '-x' ? -1 : 0;
    const az = dir === '+z' ? 1 : dir === '-z' ? -1 : 0;
    for (let i = 0; i < steps; i++) {
      const top = y + (i + 1) * riser;
      const bottom = opts.solid === false ? top - riser - 0.12 : y;
      const along = (i + 0.5) * tread;
      const cx = x + ax * along;
      const cz = z + az * along;
      const w = ax !== 0 ? tread : width;
      const d = az !== 0 ? tread : width;
      // Visual step geometry only — physics uses the seamless ramp + top landing pad below
      this.box(cx, (top + bottom) / 2, cz, w, top - bottom, d, mat, { collide: false });
      // nosing strip
      this.box(
        x + ax * (i * tread + 0.02), top - 0.01, z + az * (i * tread + 0.02),
        ax !== 0 ? 0.04 : width, 0.022, az !== 0 ? 0.04 : width, 'darkSteel',
      );
    }
    // Seamless ramp collider from (-0.5*tread, y) to (run - 0.5*tread, y + rise)
    // so bottom edge is buried below y (zero bottom lip) and top meets a flat top-tread pad.
    const angle = Math.atan2(rise, run);
    const len = Math.hypot(rise, run);
    const midAlong = (run - tread) / 2;
    const midY = y + rise / 2;
    const thick = 0.18;
    const nAlong = -Math.sin(angle);
    const nY = Math.cos(angle);
    const cx = x + ax * midAlong;
    const cz = z + az * midAlong;
    const offAlong = -nAlong * (thick / 2);
    const offY = -nY * (thick / 2);
    this.colliders.push({
      position: [cx + ax * offAlong, midY + offY, cz + az * offAlong],
      half: ax !== 0 ? [len / 2, thick / 2, width / 2] : [width / 2, thick / 2, len / 2],
      rotation: ax !== 0 ? [0, 0, ax * angle] : [-az * angle, 0, 0],
    });
    // Flat horizontal top-tread collider from (run - 0.5*tread) to run at height (y + rise)
    const padLen = tread * 0.6;
    const padAlong = run - padLen / 2;
    this.colliders.push({
      position: [x + ax * padAlong, y + rise - 0.08, z + az * padAlong],
      half: ax !== 0 ? [padLen / 2, 0.08, width / 2] : [width / 2, 0.08, padLen / 2],
    });
  }

  /** Railing: posts + top rail + mid rail (collidable). */
  railing(x1: number, z1: number, x2: number, z2: number, y1: number, y2: number, h = 1.0) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const n = Math.max(2, Math.round(len / 1.2) + 1);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const px = x1 + (x2 - x1) * f;
      const pz = z1 + (z2 - z1) * f;
      const py = y1 + (y2 - y1) * f;
      this.cyl(px, py + h / 2, pz, 0.025, 0.025, h, 'steel', { segments: 8 });
    }
    const rotY = -Math.atan2(z2 - z1, x2 - x1);
    const slope = Math.atan2(y2 - y1, len);
    for (const hh of [h, h * 0.5]) {
      this.box((x1 + x2) / 2, (y1 + y2) / 2 + hh, (z1 + z2) / 2, Math.hypot(len, y2 - y1), 0.045, 0.045, 'steel', {
        rotY,
        rotZ: slope,
      });
    }
    // invisible collision panel
    const cy = (y1 + y2) / 2 + h / 2;
    this.colliders.push({
      position: [(x1 + x2) / 2, cy, (z1 + z2) / 2],
      half: [Math.hypot(len, y2 - y1) / 2, h / 2 + 0.1, 0.06],
      rotation: [0, rotY, slope],
    });
  }

  build(): BuiltMesh[] {
    const out: BuiltMesh[] = [];
    for (const [mat, list] of this.groups) {
      const merged = mergeGeometries(list, false);
      if (!merged) continue;
      merged.computeBoundingSphere();
      merged.computeBoundingBox();
      out.push({ mat, geometry: merged });
      list.forEach((g) => g.dispose());
    }
    this.groups.clear();
    return out;
  }
}
