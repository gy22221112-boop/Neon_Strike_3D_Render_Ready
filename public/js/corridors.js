// NEON STRIKE V10 — sci-fi corridor modules (Unity EnvironmentPack FBX) as map geometry.
// Modules are Z-up and in centimetres in the FBX: rotate to Y-up and scale to metres (0.01).
// Walls become collision boxes built from their vertical triangles, so players and bots
// cannot walk through the corridor walls.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

export const CORRIDOR_FILES = {
  straight: 'models/corridors/SciFiCorridorsNormal.fbx', // 4 m (X) x 6 m (Z), open at both ends on X
  end: 'models/corridors/SciFiCorridorsEnd.fbx',         // dead end, opening on +X
  tee: 'models/corridors/SciFiCorridorsT.fbx',
  corner: 'models/corridors/SciFiCorridorsL.fbx',
  cross: 'models/corridors/SciFiCorridors4Exits.fbx',
};

const loader = new FBXLoader();
const cache = new Map();

function loadRaw(file) {
  if (!cache.has(file)) {
    cache.set(file, new Promise((resolve, reject) => loader.load(file, resolve, undefined, reject)));
  }
  return cache.get(file).then(o => o.clone(true));
}

// Collision boxes for every vertical face that overlaps the body height (0.3–2.2 m).
// Each triangle becomes a thin box; boxes are deduplicated by rounded corners.
function collectWallBoxes(root, out, seen) {
  root.updateMatrixWorld(true);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  root.traverse(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    const idx = o.geometry.index;
    const count = idx ? idx.count : pos.count;
    for (let i = 0; i < count; i += 3) {
      const ia = idx ? idx.getX(i) : i, ib = idx ? idx.getX(i + 1) : i + 1, ic = idx ? idx.getX(i + 2) : i + 2;
      a.fromBufferAttribute(pos, ia).applyMatrix4(o.matrixWorld);
      b.fromBufferAttribute(pos, ib).applyMatrix4(o.matrixWorld);
      c.fromBufferAttribute(pos, ic).applyMatrix4(o.matrixWorld);
      n.subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
      const len = n.length();
      if (len < 1e-9 || Math.abs(n.y / len) > 0.2) continue;          // keep vertical faces only
      const ymin = Math.min(a.y, b.y, c.y), ymax = Math.max(a.y, b.y, c.y);
      if (ymax < 0.3 || ymin > 2.2) continue;                           // only heights the body touches
      const min = new THREE.Vector3(Math.min(a.x, b.x, c.x) - .05, ymin, Math.min(a.z, b.z, c.z) - .05);
      const max = new THREE.Vector3(Math.max(a.x, b.x, c.x) + .05, ymax, Math.max(a.z, b.z, c.z) + .05);
      const key = [min.x, min.z, max.x, max.z].map(v => Math.round(v * 20)).join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(new THREE.Box3(min, max));
    }
  });
}

// Place one module so that its footprint minimum corner sits at (x, z), rotated by rotY (radians, multiple of 90°).
export async function placeModule(scene, colliders, type, x, z, rotY = 0) {
  const raw = await loadRaw(CORRIDOR_FILES[type]);
  const g = new THREE.Group();
  g.add(raw);
  raw.rotation.x = -Math.PI / 2;
  raw.scale.setScalar(0.01);
  g.rotation.y = rotY;
  g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g);
  g.position.set(x - b.min.x, -b.min.y, z - b.min.z);
  g.updateMatrixWorld(true);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g);
  collectWallBoxes(g, colliders, new Set());
  return g;
}

// The station map: a straight hall with dead ends on both sides, plus blocks that stand outside the hall as cover.
export const STATION_LAYOUT = [
  { type: 'end', x: 0, z: 0, rot: 0 },
  { type: 'straight', x: 4.1, z: 0, rot: 0 },
  { type: 'straight', x: 8.1, z: 0, rot: 0 },
  { type: 'straight', x: 12.1, z: 0, rot: 0 },
  { type: 'straight', x: 16.1, z: 0, rot: 0 },
  { type: 'end', x: 20.2, z: 0, rot: Math.PI },
];
export const STATION_EXTRA = [
  { type: 'corner', x: -16, z: -14, rot: 0 },
  { type: 'tee', x: 26, z: -16, rot: Math.PI / 2 },
  { type: 'cross', x: -10, z: 16, rot: 0 },
];
export const STATION_BOUNDS = { minX: 0, maxX: 24, minZ: 0, maxZ: 6 };

export async function buildStation(scene, colliders) {
  const all = [...STATION_LAYOUT, ...STATION_EXTRA];
  for (const m of all) await placeModule(scene, colliders, m.type, m.x, m.z, m.rot);
  return STATION_BOUNDS;
}
