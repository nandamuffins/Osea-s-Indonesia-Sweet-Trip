// Art rules. UI colours come from the "Kueh counter" palette in the Figma
// style guide; scene colours are chosen to sit beside them without competing.
export const palette = {
  // UI (Kueh counter)
  cream: '#fff8eb',     // Coconut Cream: page background
  plum: '#30223b',      // Plum Ink: text and icons
  pandan: '#2c591e',    // Pandan Leaf: primary action
  yam: '#603678',       // Purple Yam: secondary action
  jelly: '#a5cd46',     // Pandan Jelly: highlights
  rose: '#f3a9b8',      // Rose Kueh: badges, the map pin
  ice: '#a5e0dd',       // Coconut Ice: tinted surfaces, shallow water
  mango: '#ffbd73',     // Mango Swirl: playful accents
  // Scene
  sea: '#62c9d6',       // bright aqua water
  soil: '#5fae45',      // island sides
  grass: '#9fd25a',     // island top layer
  sand: '#f6e2b3',      // beaches
  palm: '#a86a3d',      // volcanoes, trunks
  pine: '#3f8a3a',      // dark foliage
  bush: '#b6dc5c',      // light foliage
};

// Clay material settings shared by every 3D piece (map, props, treats).
export const clay = {
  roughness: 0.62,
  sheen: 0.55,
  sheenRoughness: 0.75,
  clearcoat: 0.08,
  clearcoatRoughness: 0.6,
  bumpScale: 0.6,
};

// Soft, fuzzy surfaces (clouds, bushes, hero treats): a flocked look.
export const fuzz = {
  roughness: 1,
  sheen: 1,
  sheenRoughness: 0.35,
  clearcoat: 0,
  bumpScale: 1.4,
};

// Map projection: degrees to scene units.
export const MAP = { lon0: 118, lat0: -2, scale: 0.3 };
export const toScene = (lon, lat) => [(lon - MAP.lon0) * MAP.scale, (lat - MAP.lat0) * MAP.scale];
