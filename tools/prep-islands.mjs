// Usage: node prep-islands.mjs <ne_50m_land.geojson> <out.json>
import fs from 'node:fs';
const [,, src, out] = process.argv;
const gj = JSON.parse(fs.readFileSync(src, 'utf8'));
const REG = { minLon: 94, maxLon: 156, minLat: -11.5, maxLat: 7.5 };
const CLIP_LON = 141.2;
const polys = [];
for (const f of gj.features) {
  const g = f.geometry;
  const list = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  for (const p of list) {
    const ring = p[0];
    let [a, b, c, d] = [1e9, -1e9, 1e9, -1e9];
    for (const [x, y] of ring) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
    if (a >= REG.minLon && b <= REG.maxLon && c >= REG.minLat && d <= REG.maxLat) polys.push(ring);
  }
}
const area = r => { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += x1 * y2 - x2 * y1; } return s / 2; };
const centroid = r => { let cx = 0, cy = 0; for (const [x, y] of r) { cx += x; cy += y; } return [cx / r.length, cy / r.length]; };
function clip(r) { // keep x <= CLIP_LON
  const o = []; const inside = p => p[0] <= CLIP_LON;
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length];
    if (inside(p)) o.push(p);
    if (inside(p) !== inside(q)) { const t = (CLIP_LON - p[0]) / (q[0] - p[0]); o.push([CLIP_LON, p[1] + t * (q[1] - p[1])]); }
  }
  return o;
}
function dp(pts, eps) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let md = 0, mi = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    const d = L < 1e-9 ? Math.hypot(x - a[0], y - a[1]) : Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / L;
    if (d > md) { md = d; mi = i; }
  }
  if (md > eps) return [...dp(pts.slice(0, mi + 1), eps).slice(0, -1), ...dp(pts.slice(mi), eps)];
  return [a, b];
}
function chaikin(r, n) {
  for (let k = 0; k < n; k++) {
    const o = [];
    for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; o.push([.75 * p[0] + .25 * q[0], .75 * p[1] + .25 * q[1]], [.25 * p[0] + .75 * q[0], .25 * p[1] + .75 * q[1]]); }
    r = o;
  }
  return r;
}
const NAMED = [
  ['sumatra', 101.5, -0.5], ['java', 110, -7.3], ['bali', 115.1, -8.4], ['kalimantan', 114, 0.5],
  ['sulawesi', 121, -2], ['papua', 137, -4], ['halmahera', 128, 0.9], ['seram', 129.5, -3.1],
];
const out_ = [];
for (let r of polys) {
  if (r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r = r.slice(0, -1);
  r = clip(r);
  const A = Math.abs(area(r));
  if (A < 0.12) continue;
  const [cx, cy] = centroid(r);
  let id = null, best = 1e9;
  for (const [n, x, y] of NAMED) { const d = Math.hypot(cx - x, cy - y); if (d < best) { best = d; id = n; } }
  const big = A > 3;
  if (!(best < (big ? 6 : 0.9))) id = null;
  if (id && out_.some(o => o.id === id)) { const prev = out_.find(o => o.id === id); if (prev.area < A) prev.id = null; else id = null; }
  const eps = big ? 0.12 : 0.06;
  let s = dp([...r, r[0]], eps).slice(0, -1);
  if (s.length < 4) continue;
  if (area(s) < 0) s.reverse();
  s = chaikin(s, 2);
  out_.push({ id, area: +A.toFixed(2), c: [+cx.toFixed(2), +cy.toFixed(2)], ring: s.map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]) });
}
out_.sort((a, b) => b.area - a.area);
fs.writeFileSync(out, JSON.stringify({ source: 'Natural Earth 1:50m land (public domain), simplified', clipLon: CLIP_LON, islands: out_ }));
console.log(out_.map(o => `${o.id ?? '-'} ${o.area} ${o.c} pts=${o.ring.length}`).join('\n'));
