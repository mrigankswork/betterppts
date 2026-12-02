// Rich-text markup + text measurement (for overflow warnings at build time).
//
// Markup inside any string passed to the kit:
//   **bold**        -> bold
//   ==key phrase==  -> bold + palette primary color (the "colored keyword" look of the winning decks)
//   ++accent++      -> bold + palette accent color
//   __italic__      -> italic
//   \n              -> new paragraph
const path = require('path');
const opentype = require('opentype.js');

let FONT = null;
function font() {
  if (!FONT) {
    const buf = require('fs').readFileSync(path.join(__dirname, '..', 'assets', 'fonts', 'OpenSans.ttf'));
    FONT = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return FONT;
}

// Width factor of other faces relative to Open Sans (rough, conservative).
const FACE_FACTOR = {
  'open sans': 1, calibri: 0.87, arial: 0.95, helvetica: 0.95, 'ibm plex sans condensed': 0.8,
  montserrat: 1.08, lato: 0.92, 'segoe ui': 0.95, roboto: 0.93, inter: 0.98, poppins: 1.07,
};
function faceFactor(face) { return FACE_FACTOR[(face || 'open sans').toLowerCase()] || 1; }

const TOKEN = /(\*\*[^*]+?\*\*|==[^=]+?==|\+\+[^+]+?\+\+|__[^_]+?__)/g;

// Parse one paragraph string into runs [{text, bold, italic, color}]
function parseInline(str, pal) {
  const runs = [];
  for (const part of String(str).split(TOKEN)) {
    if (!part) continue;
    if (part.startsWith('**')) runs.push({ text: part.slice(2, -2), bold: true });
    else if (part.startsWith('==')) runs.push({ text: part.slice(2, -2), bold: true, color: pal && pal.primary });
    else if (part.startsWith('++')) runs.push({ text: part.slice(2, -2), bold: true, color: pal && (pal.accentText || pal.accent) });
    else if (part.startsWith('__')) runs.push({ text: part.slice(2, -2), italic: true });
    else runs.push({ text: part });
  }
  return runs;
}

function stripMarkup(str) { return String(str).replace(TOKEN, m => m.slice(2, -2)); }

// Convert markup text (string, or array of paragraphs/bullet items) into pptxgenjs runs.
// items: string | Array<string | {text, level, bullet, bold, color, size}>
// opts: {pal, bullet (bool|'num'), paraSpaceAfter, color, bold, size, align}
function toRuns(items, opts = {}) {
  const pal = opts.pal;
  const paras = Array.isArray(items) ? items : String(items).split('\n');
  const out = [];
  paras.forEach((p, pi) => {
    const item = typeof p === 'object' && p !== null ? p : { text: p };
    const runs = parseInline(item.text == null ? '' : item.text, pal);
    if (!runs.length) runs.push({ text: '' });
    const bullet = item.bullet !== undefined ? item.bullet : opts.bullet;
    runs.forEach((r, ri) => {
      const o = {};
      if (r.bold || item.bold || opts.bold) o.bold = true;
      if (r.italic || item.italic) o.italic = true;
      const c = r.color || item.color || opts.color; if (c) o.color = c;
      const s = item.size || opts.size; if (s) o.fontSize = s;
      if (ri === 0) {
        if (bullet) {
          o.bullet = bullet === 'num' ? { type: 'number', indent: 14 } : (opts.bulletChar ? { code: opts.bulletChar, indent: 11 } : { indent: 11 });
          o.indentLevel = item.level || 0;
        }
        if (opts.paraSpaceAfter != null) o.paraSpaceAfter = opts.paraSpaceAfter;
        if (opts.align) o.align = opts.align;
      }
      if (ri === runs.length - 1 && pi < paras.length - 1) o.breakLine = true;
      out.push({ text: r.text, options: o });
    });
  });
  return out;
}

// ---- measurement -----------------------------------------------------------
function textWidthIn(str, sizePt, bold, face) {
  const f = font();
  const w = f.getAdvanceWidth(str, sizePt) * faceFactor(face) * (bold ? 1.06 : 1);
  return w / 72;
}

// Number of wrapped lines for one paragraph in a box of innerW inches.
function wrapLines(str, sizePt, innerW, bold, face) {
  const words = stripMarkup(str).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  let lines = 1, cur = 0; const space = textWidthIn(' ', sizePt, bold, face);
  for (const w of words) {
    const ww = textWidthIn(w, sizePt, bold, face);
    if (cur === 0) { cur = ww; if (ww > innerW) lines += Math.floor(ww / innerW); }
    else if (cur + space + ww <= innerW) cur += space + ww;
    else { lines++; cur = ww; }
  }
  return lines;
}

// Estimate height (inches) of markup text in a box.
function measure(items, { w, size, bold, face, marginPt = 4, lineSpacing = 1.2, paraSpaceAfter = 0, bulletIndentIn = 0.18, bullet }) {
  const paras = Array.isArray(items) ? items : String(items).split('\n');
  const innerW = Math.max(0.1, w - (2 * marginPt) / 72);
  let h = 0, maxLineW = 0;
  for (const p of paras) {
    const item = typeof p === 'object' && p !== null ? p : { text: p };
    const s = item.size || size;
    const isB = item.bullet !== undefined ? item.bullet : bullet;
    const indent = isB ? bulletIndentIn * (1 + (item.level || 0)) : 0;
    const n = wrapLines(item.text || '', s, innerW - indent, bold || item.bold, face);
    h += (n * s * lineSpacing + paraSpaceAfter) / 72;
    maxLineW = Math.max(maxLineW, Math.min(innerW, textWidthIn(stripMarkup(item.text || ''), s, bold || item.bold, face)));
  }
  return { h: h + (2 * marginPt) / 72, lineW: maxLineW };
}

// Largest font size (>= min) at which the text fits the box; returns {size, fits}.
function fitSize(items, box, opts) {
  for (let s = opts.size; s >= (opts.min || opts.size - 3); s -= 0.5) {
    if (measure(items, { ...opts, w: box.w, size: s }).h <= box.h + 0.02) return { size: s, fits: true };
  }
  return { size: opts.min || opts.size - 3, fits: false };
}

module.exports = { parseInline, toRuns, stripMarkup, measure, fitSize, textWidthIn, wrapLines };
