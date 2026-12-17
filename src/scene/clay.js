import * as THREE from 'three';
import { clay, fuzz } from '../theme.js';

// A soft, blotchy noise used as a bump map, so surfaces read as hand-pressed
// clay instead of perfect plastic. Generated once, shared by every material.
let bumpTex;
function clayBump() {
  if (bumpTex) return bumpTex;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1400; i++) {
    const x = rnd() * size, y = rnd() * size, r = 2 + rnd() * 9;
    const v = Math.round(110 + rnd() * 40);
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(${v},${v},${v},0.35)`);
    grd.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grd;
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      g.save(); g.translate(dx, dy); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore();
    }
  }
  bumpTex = new THREE.CanvasTexture(c);
  bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(3, 3);
  return bumpTex;
}

const cache = new Map();
export function clayMaterial(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (cache.has(key)) return cache.get(key);
  const { fuzzy, ...rest } = opts;
  const base = fuzzy ? fuzz : clay;
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: base.roughness,
    sheen: base.sheen,
    sheenRoughness: base.sheenRoughness,
    sheenColor: new THREE.Color(fuzzy ? '#fffdf5' : '#ffffff'),
    clearcoat: base.clearcoat,
    clearcoatRoughness: clay.clearcoatRoughness,
    bumpMap: clayBump(),
    bumpScale: base.bumpScale,
    ...rest,
  });
  cache.set(key, m);
  return m;
}
