// Icons: Flaticon UIcons (official free Flaticon interface-icon set, shipped as web fonts)
// rendered to transparent PNGs in any color, plus pass-through for downloaded Flaticon PNGs.
//
// Icon reference forms accepted everywhere in the kit:
//   'chart-line-up'          -> UIcons regular-rounded (default style)
//   'sr:chart-line-up'       -> solid-rounded   (rr|rs|sr|ss|br|bs|tr|ts)
//   'path/to/icon.png'       -> a file (e.g. colorful icon downloaded from flaticon.com) used as-is
// Attribution (Flaticon license): add "Icons: Flaticon (UIcons / Freepik)" in the appendix sources.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const opentype = require('opentype.js');

const PKG = path.join(__dirname, '..', 'node_modules', '@flaticon', 'flaticon-uicons', 'css');
const STYLE = {
  rr: ['regular', 'rounded'], rs: ['regular', 'straight'], sr: ['solid', 'rounded'], ss: ['solid', 'straight'],
  br: ['bold', 'rounded'], bs: ['bold', 'straight'], tr: ['thin', 'rounded'], ts: ['thin', 'straight'],
};
const maps = {}; const fonts = {};

function styleMap(code) {
  if (maps[code]) return maps[code];
  const [w, s] = STYLE[code];
  const css = fs.readFileSync(path.join(PKG, w, `${s}.css`), 'utf8');
  const m = {}; const re = new RegExp(`\\.fi-${code}-([a-z0-9-]+):before\\{content:"\\\\([0-9a-f]+)"\\}`, 'g');
  let r; while ((r = re.exec(css))) m[r[1]] = parseInt(r[2], 16);
  const woff = fs.readdirSync(PKG).find(f => f.startsWith(`uicons-${w}-${s}-`) && f.endsWith('.woff'));
  maps[code] = { map: m, woff: path.join(PKG, woff) };
  return maps[code];
}
function styleFont(code) {
  if (!fonts[code]) {
    const buf = fs.readFileSync(styleMap(code).woff);
    fonts[code] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return fonts[code];
}

function parseRef(ref) {
  const m = /^(rr|rs|sr|ss|br|bs|tr|ts):(.+)$/.exec(ref);
  return m ? { code: m[1], name: m[2] } : { code: 'rr', name: ref };
}

function isFile(ref) { return /\.(png|jpe?g|svg|gif)$/i.test(ref) || ref.includes('/'); }

function exists(ref) {
  if (isFile(ref)) return fs.existsSync(ref);
  const { code, name } = parseRef(ref);
  return STYLE[code] && styleMap(code).map[name] !== undefined;
}

// Search icon names by keywords (all words must match).
function search(words, code = 'rr', limit = 60) {
  const names = Object.keys(styleMap(code).map);
  // Rank by how many of the words appear in the name (any word matches), then by shorter name.
  const ws = words.map(w => w.toLowerCase()).filter(Boolean);
  return names.map(n => ({ n, s: ws.filter(w => n.includes(w)).length }))
    .filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.n.length - b.n.length).slice(0, limit).map(x => x.n);
}

// Render a UIcon to a PNG file; returns the file path. Cached by (ref, color, px).
async function render(ref, color, cacheDir, px = 256) {
  if (isFile(ref)) {
    if (!fs.existsSync(ref)) throw new Error(`Icon file not found: ${ref}`);
    return ref;
  }
  const { code, name } = parseRef(ref);
  if (!STYLE[code]) throw new Error(`Unknown icon style "${code}" in "${ref}"`);
  const cp = styleMap(code).map[name];
  if (cp === undefined) {
    const alt = search(name.split('-').slice(0, 2), code, 8);
    throw new Error(`UIcon "${ref}" not found.${alt.length ? ' Similar: ' + alt.join(', ') : ''} Run: node engine/tools/icons.js search <words>`);
  }
  color = (color || '1F1F1F').replace('#', '');
  fs.mkdirSync(cacheDir, { recursive: true });
  const key = crypto.createHash('md5').update(`${code}:${name}:${color}:${px}`).digest('hex').slice(0, 12);
  const out = path.join(cacheDir, `${code}-${name}-${key}.png`);
  if (fs.existsSync(out)) return out;
  const f = styleFont(code);
  const glyph = f.charToGlyph(String.fromCodePoint(cp));
  const size = px * 0.86;
  const p0 = glyph.getPath(0, 0, size); const bb = p0.getBoundingBox();
  const gw = bb.x2 - bb.x1, gh = bb.y2 - bb.y1;
  const dx = (px - gw) / 2 - bb.x1, dy = (px - gh) / 2 - bb.y1;
  const d = glyph.getPath(dx, dy, size).toPathData(2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}"><path d="${d}" fill="#${color}"/></svg>`;
  const sharp = require('sharp');
  await sharp(Buffer.from(svg)).png().toFile(out);
  return out;
}

module.exports = { render, search, exists, isFile, STYLE };
