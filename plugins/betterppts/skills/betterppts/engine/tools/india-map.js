#!/usr/bin/env node
// LOCAL FALLBACK for India maps in the mapchart.net look (use when Chrome / mapchart.net is unavailable).
// Same map.json spec as mapchart-config.js, plus optional "labels": {"Maharashtra": "34%"}.
//   node india-map.js map.json --out assets/india-map.png [--width 1600]
const fs = require('fs');
const path = require('path');
const { toId } = require('./mapchart-config');

const args = process.argv.slice(2);
if (!args.length) { console.log('Usage: node india-map.js map.json --out map.png [--width 1600]'); process.exit(0); }
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const spec = JSON.parse(fs.readFileSync(args[0], 'utf8'));
const out = path.resolve(opt('--out', 'india-map.png'));
const width = Number(opt('--width', 1600));

const geo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'maps', 'india_states.geojson'), 'utf8'));
const colorOf = {};
const groups = spec.groups || Object.entries(spec.states || {}).map(([s, c]) => ({ label: '', color: c, states: [s] }));
for (const g of groups) for (const s of g.states) colorOf[toId(s)] = '#' + String(g.color).replace('#', '');
const def = '#' + String(spec.default || 'D9D9D9').replace('#', '');
const border = '#' + String(spec.borders || 'FFFFFF').replace('#', '');

// projection: equirectangular with cos(lat0) correction
const lat0 = 22 * Math.PI / 180, kx = Math.cos(lat0);
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
const polys = (g) => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
for (const f of geo.features) for (const p of polys(f.geometry)) for (const [lon, lat] of p[0]) {
  const x = lon * kx, y = -lat; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
}
const pad = 20, sc = (width - 2 * pad) / (maxX - minX), height = Math.round((maxY - minY) * sc + 2 * pad);
const P = ([lon, lat]) => [((lon * kx - minX) * sc + pad).toFixed(1), ((-lat - minY) * sc + pad).toFixed(1)];

let body = '';
const centroids = {};
for (const f of geo.features) {
  const id = f.properties.name.replace(/\s+/g, '_');
  const fill = colorOf[id] || def;
  let d = '', best = null, bestA = 0;
  for (const poly of polys(f.geometry)) {
    for (const ring of poly) d += 'M' + ring.map(c => P(c).join(',')).join('L') + 'Z';
    const ring = poly[0]; let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < ring.length - 1; i++) { const [x1, y1] = P(ring[i]).map(Number), [x2, y2] = P(ring[i + 1]).map(Number); const cr = x1 * y2 - x2 * y1; a += cr; cx += (x1 + x2) * cr; cy += (y1 + y2) * cr; }
    if (Math.abs(a) > bestA) { bestA = Math.abs(a); best = [cx / (3 * a), cy / (3 * a)]; }
  }
  centroids[id] = best;
  body += `<path d="${d}" fill="${fill}" stroke="${border}" stroke-width="${(width / 1600 * 1.4).toFixed(2)}" stroke-linejoin="round"/>`;
}
const fsz = Math.round(width / 1600 * 22);
if (spec.labels) for (const [st, t] of Object.entries(spec.labels)) {
  const c = centroids[toId(st)]; if (!c) continue;
  body += `<text x="${c[0].toFixed(1)}" y="${c[1].toFixed(1)}" font-family="Arial" font-weight="bold" font-size="${fsz}" text-anchor="middle" dominant-baseline="middle" fill="${spec.labelColor ? '#' + spec.labelColor.replace('#', '') : '#1F1F1F'}">${String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
}
if (spec.legend !== false && groups.some(g => g.label)) {
  // Big enough to read when the map is placed ~3in wide. For small maps prefer legend:false + s.legend() on the slide.
  const lf = Math.round(width / 1600 * 46), box = lf * 1.1, x = pad + width * 0.02;
  let y = height * 0.97 - groups.filter(g => g.label).length * box * 1.6;
  for (const g of groups.filter(g => g.label)) {
    body += `<rect x="${x}" y="${y}" width="${box}" height="${box}" fill="#${String(g.color).replace('#', '')}"/>`;
    body += `<text x="${x + box * 1.4}" y="${y + box * 0.85}" font-family="Arial" font-size="${lf}" fill="#1F1F1F">${String(g.label).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
    y += box * 1.6;
  }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
require('sharp')(Buffer.from(svg)).png().toFile(out).then(() => console.log(out));
