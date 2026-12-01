// NEON STRIKE V8 — FBX weapon loader.
// Loads the bundled FBX models once, normalises them to a first-person gun
// (barrel pointing down -Z, sized and placed in camera space) and returns a
// muzzle point for the muzzle flash light.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

// Weapon name -> model file (relative to public/). Weapons without a file
// fall back to the procedural model in index.html.
export const WEAPON_FILES = {
  'AK-47': 'models/ak47.fbx',
  'M4A1': 'models/m16.fbx',
  'G36C': 'models/g36c.fbx',
  'SCAR-H': 'models/scar-h.fbx',
  'Steyr AUG': 'models/steyr-aug.fbx',
  'MP5': 'models/mp5.fbx',
  'P90': 'models/p90.fbx',
  'Vector SMG': 'models/vector-smg.fbx',
  'Desert Eagle': 'models/desert-eagle.fbx',
};

// Target length of the gun in camera space, and its resting position.
const GUN_LENGTH = 0.85;
const GUN_REST = new THREE.Vector3(0.34, -0.27, -0.6);

const cache = new Map();
const loader = new FBXLoader();

function loadRaw(url) {
  return new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
}

// Orient the model so its longest axis runs along -Z, scale and centre it on
// GUN_REST, and report where the muzzle (front-most point) sits.
export function normalizeWeapon(model) {
  const inner = model;
  inner.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(inner).getSize(new THREE.Vector3());
  if (size.y >= size.x && size.y >= size.z) inner.rotation.x = -Math.PI / 2; // Y -> -Z
  else if (size.x >= size.z) inner.rotation.y = Math.PI / 2;                 // X -> -Z

  const wrap = new THREE.Group();
  wrap.add(inner);
  wrap.updateMatrixWorld(true);
  const s = new THREE.Box3().setFromObject(wrap).getSize(new THREE.Vector3());
  const k = GUN_LENGTH / Math.max(s.x, s.y, s.z);
  wrap.scale.setScalar(k);
  wrap.updateMatrixWorld(true);

  const c = new THREE.Box3().setFromObject(wrap).getCenter(new THREE.Vector3());
  wrap.position.copy(GUN_REST).sub(c);
  wrap.updateMatrixWorld(true);

  const b = new THREE.Box3().setFromObject(wrap);
  wrap.userData.muzzle = new THREE.Vector3(GUN_REST.x, GUN_REST.y + 0.02, b.min.z);
  wrap.userData.centre = c.clone();   // offset between the model origin and its centre, used by placeWeapon
  wrap.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  return wrap;
}

// Returns a fresh, normalised copy of the weapon model (cached download).
export async function loadWeaponModel(file) {
  if (!cache.has(file)) {
    cache.set(file, loadRaw(file).then(obj => normalizeWeapon(obj)).catch(err => { cache.delete(file); throw err; }));
  }
  const base = await cache.get(file);
  const copy = base.clone(true);
  copy.userData.muzzle = base.userData.muzzle.clone();
  copy.userData.centre = base.userData.centre.clone();
  return copy;
}

// Put a weapon model at a chosen spot in its parent's space (e.g. a bot's hands) and move its muzzle with it.
export function placeWeapon(model, target) {
  const old = model.position.clone();
  model.position.copy(target).sub(model.userData.centre);
  model.userData.muzzle.add(model.position.clone().sub(old));
  return model;
}

// Warm the cache so the first weapon switch does not stall.
export function preloadWeapons(files = Object.values(WEAPON_FILES)) {
  return Promise.allSettled(files.map(f => loadWeaponModel(f)));
}
