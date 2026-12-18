import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import islandsData from '../data/islands.json';
import { palette, toScene } from '../theme.js';
import { clayMaterial } from './clay.js';

// Which open island (or coming-soon group) each Natural Earth polygon belongs to.
function groupOf(isl) {
  if (isl.id && isl.id !== 'halmahera' && isl.id !== 'seram') return isl.id;
  const [lon, lat] = isl.c;
  if (lon > 125.5 && lon < 131.5 && lat > -4.2 && lat < 3) return 'maluku';
  return null; // decoration only
}

// Where the pin and camera aim for each island (centroids can fall in the sea).
export const ANCHORS = {
  sumatra: [101.6, -0.4], java: [110.2, -7.25], bali: [115.15, -8.38],
  kalimantan: [113.8, 0.4], sulawesi: [120.4, -1.9], maluku: [128.2, -1.2], papua: [138.4, -4.2],
};
export const anchorScene = id => toScene(...ANCHORS[id]);

const VOLCANOES = [
  [110.44, -7.54, 0.34], [112.92, -8.1, 0.3], [108.4, -6.9, 0.24], [107.6, -7.2, 0.2],
  [101.26, -1.7, 0.34], [98.39, 3.17, 0.24], [104.3, -4.0, 0.22],
  [115.5, -8.34, 0.26], [124.79, 1.36, 0.22],
];

function pointInRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function useIslandGeometry() {
  return useMemo(() => islandsData.islands.map((isl, i) => {
    const pts = isl.ring.map(([lon, lat]) => new THREE.Vector2(...toScene(lon, lat)));
    const shape = new THREE.Shape(pts);
    const areaU = isl.area * 0.09; // deg² to scene units²
    const b = Math.min(0.11, Math.sqrt(areaU) * 0.13);
    const h = Math.min(0.26, 0.06 + Math.sqrt(areaU) * 0.07);
    const land = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelThickness: b * 0.9, bevelSize: b, bevelSegments: 5, curveSegments: 4 });
    const beach = new THREE.ExtrudeGeometry(shape, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.03, bevelSize: b * 2.2 + 0.03, bevelSegments: 3, curveSegments: 4 });
    // lighter grass layer on top, inset from the coast: the two-tone toy look
    const cap = new THREE.ExtrudeGeometry(shape, { depth: 0.01, bevelEnabled: true, bevelThickness: b * 0.5, bevelSize: b * 0.35, bevelSegments: 4, curveSegments: 4 });
    land.rotateX(-Math.PI / 2);
    beach.rotateX(-Math.PI / 2);
    cap.rotateX(-Math.PI / 2);
    cap.translate(0, h + b * 0.55, 0);
    return { key: i, group: groupOf(isl), land, beach, cap, landTop: h + b * 1.05, ring: isl.ring, area: isl.area };
  }), []);
}

function Trees({ islands }) {
  const { all } = useMemo(() => {
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const out = [];
    for (const isl of islands) {
      if (isl.area < 1) continue;
      const n = Math.min(26, Math.round(isl.area * 0.9));
      const xs = isl.ring.map(p => p[0]), ys = isl.ring.map(p => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      let placed = 0, tries = 0;
      while (placed < n && tries++ < n * 40) {
        const p = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)];
        const m = 0.45; // keep away from the coast
        if (![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([dx, dy]) => pointInRing([p[0] + dx, p[1] + dy], isl.ring))) continue;
        if (VOLCANOES.some(([vx, vy]) => Math.hypot(vx - p[0], vy - p[1]) < 1.1)) continue;
        if (out.some(o => o.lon !== undefined && Math.hypot(o.lon - p[0], o.lat - p[1]) < 0.75)) continue;
        const [x, z] = toScene(...p);
        out.push({ lon: p[0], lat: p[1], x, z: -z, y: isl.landTop, s: 0.1 + rnd() * 0.06, group: isl.group });
        placed++;
      }
    }
    // three kinds, like the references: tall capsule trees, soft pines, fuzzy bushes
    const kinds = out.map((_, i) => i % 3);
    const count = k => kinds.filter(x => x === k).length;
    const pineGeo = new THREE.LatheGeometry(
      Array.from({ length: 14 }, (_, i) => { const t = i / 13; return new THREE.Vector2(Math.max(0.001, (1 - t) * 0.9 * Math.sqrt(Math.sin(Math.PI * Math.min(1, t * 0.55 + 0.45)))), t * 2.6); }), 20);
    const caps = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.55, 1.1, 8, 16), clayMaterial('#4e9f3f'), count(0));
    const pines = new THREE.InstancedMesh(pineGeo, clayMaterial(palette.pine), count(1));
    const bushes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), clayMaterial(palette.bush, { fuzzy: true }), count(2) * 3);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.22, 1, 8), clayMaterial(palette.palm), count(0) + count(1));
    const o = new THREE.Object3D();
    const n = [0, 0, 0]; let tr = 0;
    const put = (m, i, x, y, z, sx, sy, sz, ry = 0) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
    out.forEach((t, i) => {
      const k = kinds[i], s = t.s;
      if (k === 0) { put(caps, n[0]++, t.x, t.y + s * 1.9, t.z, s, s, s); put(trunks, tr++, t.x, t.y + s * 0.5, t.z, s, s * 1.0, s); }
      if (k === 1) { put(pines, n[1]++, t.x, t.y + s * 0.5, t.z, s * 0.75, s * 0.9, s * 0.75); put(trunks, tr++, t.x, t.y + s * 0.3, t.z, s, s * 0.6, s); }
      if (k === 2) {
        const b = s * 0.75;
        put(bushes, n[2]++, t.x, t.y + b * 0.5, t.z, b, b * 0.85, b);
        put(bushes, n[2]++, t.x + b * 0.9, t.y + b * 0.35, t.z + b * 0.3, b * 0.7, b * 0.6, b * 0.7);
        put(bushes, n[2]++, t.x - b * 0.8, t.y + b * 0.3, t.z + b * 0.4, b * 0.6, b * 0.5, b * 0.6);
      }
    });
    const all = [caps, pines, bushes, trunks];
    for (const m of all) { m.castShadow = true; m.receiveShadow = true; }
    return { all };
  }, [islands]);
  return all.map((m, i) => <primitive key={i} object={m} />);
}

const volcanoGeo = (() => {
  // a soft cone: wide skirt, concave slopes, rounded rim around a small crater
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const r = 1 - 0.78 * Math.pow(t, 0.75);
    const y = Math.pow(t, 1.25) * 0.95;
    pts.push(new THREE.Vector2(r, y));
  }
  pts.push(new THREE.Vector2(0.2, 1.0), new THREE.Vector2(0.14, 0.96), new THREE.Vector2(0.0, 0.9));
  const g = new THREE.LatheGeometry(pts, 32);
  g.computeVertexNormals();
  return g;
})();

function Volcanoes({ y }) {
  return VOLCANOES.map(([lon, lat, s0], i) => {
    const s = s0 * 1.25;
    const [x, z] = toScene(lon, lat);
    return (
      <group key={i} position={[x, y, -z]} scale={[s, s * 1.15, s]}>
        <mesh geometry={volcanoGeo} material={clayMaterial(palette.palm)} castShadow receiveShadow />
        <mesh position={[0, 0.93, 0]} scale={[0.17, 0.04, 0.17]} material={clayMaterial('#7d4a2a')}>
          <sphereGeometry args={[1, 16, 8]} />
        </mesh>
        <mesh position={[0.05, 1.25, 0]} scale={[0.16, 0.13, 0.16]} material={clayMaterial('#ffffff', { roughness: 0.85 })}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      </group>
    );
  });
}

function Cloud({ position, scale = 1, speed = 1 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.4 * speed;
    ref.current.position.y = position[1] + Math.sin(t) * 0.08;
    ref.current.position.x = position[0] + Math.sin(t * 0.37) * 0.25;
  });
  const m = clayMaterial('#ffffff', { fuzzy: true });
  return (
    <group ref={ref} position={position} scale={scale}>
      {[[0, 0, 0, 0.42], [0.42, -0.06, 0.05, 0.3], [-0.4, -0.08, 0, 0.28], [0.12, 0.16, -0.05, 0.3]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[r, r * 0.85, r]} material={m} castShadow>
          <sphereGeometry args={[1, 20, 14]} />
        </mesh>
      ))}
    </group>
  );
}

function Island({ geo, selected, dim, onPick }) {
  const ref = useRef();
  const soil = clayMaterial(palette.soil);
  const grass = clayMaterial(palette.grass);
  const grassSel = clayMaterial('#c4e86e');
  const soilDim = clayMaterial('#7fb86a');
  const grassDim = clayMaterial('#b9dc84');
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = selected ? 0.14 : 0;
    ref.current.position.y += (target - ref.current.position.y) * Math.min(1, dt * 8);
  });
  const pick = geo.group && onPick ? e => { e.stopPropagation(); onPick(geo.group); } : undefined;
  return (
    <group ref={ref}>
      <mesh geometry={geo.beach} material={clayMaterial(palette.sand)} receiveShadow onClick={pick} />
      <mesh geometry={geo.land} material={dim ? soilDim : soil} castShadow receiveShadow onClick={pick} />
      <mesh geometry={geo.cap} material={selected ? grassSel : dim ? grassDim : grass} receiveShadow onClick={pick} />
    </group>
  );
}

function Pin({ id }) {
  const ref = useRef();
  const target = useRef(new THREE.Vector3());
  useFrame(({ clock }, dt) => {
    if (!ref.current || !id) return;
    const [x, z] = anchorScene(id);
    target.current.set(x, 1.05 + Math.sin(clock.elapsedTime * 3) * 0.06, -z);
    ref.current.position.lerp(target.current, Math.min(1, dt * 7));
    ref.current.rotation.y += dt * 0.8;
  });
  return (
    <group ref={ref} visible={!!id} scale={1.3}>
      <mesh material={clayMaterial(palette.rose)} castShadow position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.17, 24, 16]} />
      </mesh>
      <mesh material={clayMaterial(palette.rose)} castShadow position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.1, 0.3, 20]} />
      </mesh>
      <mesh material={clayMaterial(palette.cream)} position={[0, 0.14, 0.13]}>
        <sphereGeometry args={[0.06, 16, 12]} />
      </mesh>
    </group>
  );
}

export const TILE = { w: 17.4, d: 9.6 };

// A rounded dish, like the round diorama bases in the references:
// aqua water on a thick cream plate.
function capsule(w, d) {
  const r = d / 2, s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -r);
  s.lineTo(w / 2 - r, -r);
  s.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-w / 2 + r, r);
  s.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  return s;
}
function Plate() {
  const [water, plate] = useMemo(() => {
    const opts = (depth, bev) => ({ depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 8, curveSegments: 48 });
    const w = new THREE.ExtrudeGeometry(capsule(TILE.w, TILE.d), opts(0.3, 0.18));
    const p = new THREE.ExtrudeGeometry(capsule(TILE.w + 0.5, TILE.d + 0.5), opts(0.5, 0.3));
    w.rotateX(-Math.PI / 2); w.translate(0, -0.48, 0.8);
    p.rotateX(-Math.PI / 2); p.translate(0, -1.25, 0.8);
    return [w, p];
  }, []);
  return (
    <>
      <mesh geometry={water} receiveShadow material={clayMaterial(palette.sea, { roughness: 0.35, clearcoat: 0.4, bumpScale: 0.25 })} />
      <mesh geometry={plate} receiveShadow castShadow material={clayMaterial(palette.cream)} />
    </>
  );
}

export default function Diorama({ selected, focus, onPick }) {
  const islands = useIslandGeometry();
  const landTop = 0.2;
  return (
    <group>
      {/* sea tile on a cream base, like a toy board */}
      <Plate />
      {islands.map(g => (
        <Island key={g.key} geo={g} selected={g.group && g.group === selected} dim={focus && g.group !== focus} onPick={onPick} />
      ))}
      <Trees islands={islands} />
      <Volcanoes y={landTop} />
      <Cloud position={[-5.2, 1.6, -1.8]} scale={0.9} />
      <Cloud position={[2.4, 1.9, -2.6]} scale={0.7} speed={1.3} />
      <Cloud position={[6.3, 1.4, 1.4]} scale={0.8} speed={0.8} />
      <Cloud position={[-1.4, 1.5, 2.6]} scale={0.6} speed={1.1} />
      <Pin id={selected} />
    </group>
  );
}
