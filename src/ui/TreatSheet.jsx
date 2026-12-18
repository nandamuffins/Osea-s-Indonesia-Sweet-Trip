import { Suspense } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Lights from '../scene/Lights.jsx';
import Klepon from '../scene/Klepon.jsx';
import TreatArt from './TreatArt.jsx';

const MODELS = { klepon: Klepon };

function searchUrl(treat, sites) {
  const q = `${treat.search} (${sites.map(s => `site:${s}`).join(' OR ')})`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export default function TreatSheet({ treat, sites, onClose }) {
  const Model = MODELS[treat.model];
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <section className="sheet" onClick={e => e.stopPropagation()} aria-label={treat.name}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        {Model ? (
          <div className="art art-big art-3d">
            <Canvas shadows="soft" dpr={[1, 2]} camera={{ fov: 32, position: [0, 2.5, 5.2] }} gl={{ toneMapping: THREE.NeutralToneMapping }}>
              <Suspense fallback={null}>
                <Lights shadowSize={4} />
                <Model />
                <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.2} minPolarAngle={0.5} maxPolarAngle={1.25} />
              </Suspense>
            </Canvas>
            <p className="hint">Drag to spin</p>
          </div>
        ) : (
          <TreatArt colors={treat.colors} big />
        )}
        <p className="eyebrow">{treat.local}</p>
        <h2>{treat.name}</h2>
        <p className="story">{treat.story}</p>
        <a className="go wide" href={searchUrl(treat, sites)} target="_blank" rel="noreferrer">Find a recipe</a>
      </section>
    </div>
  );
}
