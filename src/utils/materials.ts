import * as THREE from 'three';
import { getTexture, type TextureKind } from './textures';

/** Shared material cache — avoids creating duplicate materials per mesh. */
const mats = new Map<string, THREE.Material>();

export function stdMat(color: string, roughness = 0.85, metalness = 0, key?: string) {
  const k = key ?? `std:${color}:${roughness}:${metalness}`;
  let m = mats.get(k) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    mats.set(k, m);
  }
  return m;
}

export function texMat(kind: TextureKind, repeat: [number, number], tint = '#ffffff', roughness = 0.9) {
  const k = `tex:${kind}:${repeat.join('x')}:${tint}:${roughness}`;
  let m = mats.get(k) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: getTexture(kind, repeat), color: tint, roughness });
    mats.set(k, m);
  }
  return m;
}

export function glassMat(tint = '#5b7a8c') {
  const k = `glass:${tint}`;
  let m = mats.get(k) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.08, metalness: 0.6, envMapIntensity: 1.4 });
    mats.set(k, m);
  }
  return m;
}

export const MAT = {
  get white() { return stdMat('#ece8df', 0.8); },
  get steel() { return stdMat('#9aa0a6', 0.35, 0.8); },
  get darkSteel() { return stdMat('#3c4046', 0.45, 0.7); },
  get black() { return stdMat('#1d1f22', 0.6); },
  get wood() { return texMat('wood', [1, 1], '#ffffff', 0.7); },
  get concrete() { return texMat('concrete', [1, 1], '#ffffff', 0.92); },
  get granite() { return texMat('granite', [1, 1], '#ffffff', 0.45); },
};
