import { Suspense, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import Diorama from './scene/Diorama.jsx';
import CameraRig from './scene/CameraRig.jsx';
import Lights from './scene/Lights.jsx';
import IslandCards from './ui/IslandCards.jsx';
import TreatCards from './ui/TreatCards.jsx';
import TreatSheet from './ui/TreatSheet.jsx';
import content from './data/treats.json';
import { palette } from './theme.js';

const islandById = Object.fromEntries(content.islands.map(i => [i.id, i]));

// Routes live in the hash: "" (map), "#java" (island stop), "#klepon" (treat).
function parseHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (content.treats[h]) return { island: content.treats[h].island, treat: h };
  if (islandById[h]?.open) return { island: h, treat: null };
  return { island: null, treat: null };
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  const [selected, setSelected] = useState(route.island ?? 'java');
  useEffect(() => {
    const on = () => setRoute(parseHash());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  useEffect(() => { if (route.island) setSelected(route.island); }, [route.island]);

  const go = hash => { location.hash = hash; };
  const focus = route.island;
  const bg = focus ? palette.mint : palette.sky;

  return (
    <div className="app" style={{ background: bg }}>
      <div className="stage">
        <Canvas
          shadows="soft"
          dpr={[1, 2]}
          camera={{ fov: 30, near: 0.5, far: 400, position: [0, 40, 40] }}
          gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping }}
        >
          <Suspense fallback={null}>
            <Lights />
            <Diorama selected={selected} focus={focus} onPick={id => (focus ? null : setSelected(id))} />
            <CameraRig selected={selected} focus={focus} />
          </Suspense>
        </Canvas>
      </div>

      <header className={focus ? 'top top-island' : 'top'}>
        {focus ? (
          <>
            <button className="back" onClick={() => go('')} aria-label="Back to the map">←</button>
            <div>
              <p className="eyebrow">Island stop</p>
              <h1>{islandById[focus].name}</h1>
            </div>
          </>
        ) : (
          <>
            <h1>Take a<br />sweet trip</h1>
            <p className="sub">Hop across Indonesia, one treat at a time.</p>
          </>
        )}
      </header>

      {focus ? (
        <TreatCards island={islandById[focus]} treats={content.treats} onOpen={id => go(id)} />
      ) : (
        <IslandCards islands={content.islands} selected={selected} onSelect={setSelected} onVisit={id => go(id)} />
      )}

      {route.treat && (
        <TreatSheet id={route.treat} treat={content.treats[route.treat]} sites={content.recipeSites} onClose={() => go(route.island)} />
      )}
    </div>
  );
}
