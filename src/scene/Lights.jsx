import { Environment, Lightformer } from '@react-three/drei';

// Soft studio lighting: one warm key from the upper left, a cool sky fill,
// and soft light cards in the environment for the gentle clay highlights.
export default function Lights({ shadowSize = 12 }) {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#cfe8c8', 1.1]} />
      <directionalLight
        position={[-6, 12, 7]}
        intensity={2.1}
        color="#fff3e2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={6}
        shadow-camera-left={-shadowSize}
        shadow-camera-right={shadowSize}
        shadow-camera-top={shadowSize}
        shadow-camera-bottom={-shadowSize}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#fff6ea" position={[-4, 6, 4]} scale={[8, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#d9ecff" position={[6, 3, -2]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={0.6} color="#ffffff" position={[0, 8, 0]} scale={4} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}
