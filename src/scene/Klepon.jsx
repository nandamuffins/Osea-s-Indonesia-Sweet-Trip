import { useMemo } from 'react';
import * as THREE from 'three';
import { clayMaterial } from './clay.js';

// Day 1 clay test piece: three klepon on a banana leaf.
// Proves the shared clay material on a treat before the real models on Day 4.
function Coconut({ r }) {
  const mesh = useMemo(() => {
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const n = 420;
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.22, 0.55), clayMaterial('#fffaf0', { roughness: 0.85 }), n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2;
      const v = new THREE.Vector3(Math.sqrt(1 - u * u) * Math.cos(a), Math.abs(u) * 0.9 + 0.05, Math.sqrt(1 - u * u) * Math.sin(a)).normalize();
      o.position.copy(v).multiplyScalar(r * 1.0).multiply(new THREE.Vector3(1, 0.88, 1));
      o.lookAt(o.position.clone().multiplyScalar(2));
      o.rotateZ(rnd() * Math.PI);
      o.rotateX(Math.PI / 2);
      o.scale.setScalar(r * (0.07 + rnd() * 0.05));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.castShadow = true;
    return m;
  }, [r]);
  return <primitive object={mesh} />;
}

export default function Klepon() {
  const ball = clayMaterial('#6dbb6a');
  const leafShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.7, 0);
    s.bezierCurveTo(-0.9, 1.05, 0.9, 1.05, 1.7, 0);
    s.bezierCurveTo(0.9, -1.05, -0.9, -1.05, -1.7, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 3 });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const balls = [[-0.6, 0.22], [0.6, 0.22], [0, -0.5]];
  return (
    <group position={[0, -0.35, 0]}>
      <mesh geometry={leafShape} material={clayMaterial('#4f9a5a')} receiveShadow />
      <mesh position={[0, 0.07, 0]} scale={[3.1, 0.02, 0.04]} material={clayMaterial('#6fb07a')}>
        <boxGeometry />
      </mesh>
      {balls.map(([x, z], i) => (
        <group key={i} position={[x, 0.44, z]} rotation={[0, i * 1.3, 0]}>
          <mesh material={ball} scale={[0.46, 0.4, 0.46]} castShadow receiveShadow>
            <sphereGeometry args={[1, 40, 28]} />
          </mesh>
          <Coconut r={0.46} />
        </group>
      ))}
    </group>
  );
}
