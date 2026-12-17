import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { anchorScene, TILE } from './Diorama.jsx';

// Frames the whole board on the map, or one island on an island stop.
// The view is fitted to the screen width, since phones are tall and narrow.
const ISLAND_WIDTH = { sumatra: 6.2, java: 4.4, bali: 2.2, kalimantan: 5.6, sulawesi: 4.6, papua: 5.4 };

// ?snap jumps straight to the shot (used for style-frame screenshots).
const SNAP = typeof location !== 'undefined' && new URLSearchParams(location.search).has('snap');

export default function CameraRig({ selected, focus }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3());
  const goalLook = useRef(new THREE.Vector3());

  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    let width, tx, tz, elev, lift;
    if (focus) {
      const [x, z] = anchorScene(focus);
      width = ISLAND_WIDTH[focus] ?? 4;
      [tx, tz, elev, lift] = [x, -z, 56, 0.12];
    } else {
      // On a tall phone the whole board would be tiny, so show a window
      // about 60% of the board wide and pan it to follow the selected island.
      const [sx] = selected ? anchorScene(selected) : [0];
      width = Math.min(TILE.w * 0.98, Math.max(9.5, TILE.w * aspect * 0.9));
      const room = Math.max(0, (TILE.w - width) / 2 + 0.4);
      [tx, tz, elev, lift] = [THREE.MathUtils.clamp(sx, -room, room), 0.3, 46, 0.16];
    }
    // fit horizontally, but never closer than the height allows
    const dist = Math.max(width / 2 / (tan * aspect), width * 0.45 / tan);
    const e = THREE.MathUtils.degToRad(elev);
    const az = focus ? 0 : -0.12;
    // shift the aim down the screen so the board sits above the cards
    const shift = dist * tan * 2 * lift;
    goalLook.current.set(tx, 0, tz + shift * Math.sin(e));
    goal.current.set(
      goalLook.current.x + Math.sin(az) * Math.cos(e) * dist,
      Math.sin(e) * dist,
      goalLook.current.z + Math.cos(az) * Math.cos(e) * dist,
    );
    const k = SNAP ? 1 : Math.min(1, dt * 3.2);
    camera.position.lerp(goal.current, k);
    look.current.lerp(goalLook.current, k);
    camera.lookAt(look.current);
  });
  return null;
}
