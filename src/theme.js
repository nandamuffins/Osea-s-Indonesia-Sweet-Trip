// Art rules, locked on Day 1. Every colour in the app comes from here.
// Keep it to this list: a small palette is what makes the clay look intentional.
export const palette = {
  sky: '#cfe4f2',      // powder blue, archipelago background
  mint: '#d4eedd',     // mint, island stop background
  sea: '#86c6e3',      // sea tile
  shallows: '#bfe6ef', // beach rim and shallow water
  land: '#8cc98a',     // pandan green clay
  sand: '#f3dfb4',     // sand and the cream of the cards
  palm: '#a86a3d',     // palm sugar brown: volcanoes, trunks, accents
  pink: '#f2909e',     // es pisang ijo pink: the one sharp accent (pin, buttons)
  ink: '#25304f',      // text
  cream: '#fff8ec',    // cards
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

// Map projection: degrees to scene units.
export const MAP = { lon0: 118, lat0: -2, scale: 0.3 };
export const toScene = (lon, lat) => [(lon - MAP.lon0) * MAP.scale, (lat - MAP.lat0) * MAP.scale];
