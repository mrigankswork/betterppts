// casekit - build case-competition decks in the style of the winning examples.
// Usage (see examples/sample-deck.js):
//   const ck = require('<skill>/engine/lib/casekit');
//   const deck = ck.createDeck({ template: 'classic', palette: 'maroon', font: { face: 'Open Sans', size: 12 },
//                                sections: ['Overview', 'Strategy', 'Impact', 'Appendix'], logo: 'assets/client.png' });
//   deck.titleSlide({...});  const s = deck.contentSlide({ title, subtitle, section });
//   const [a, b] = ck.cols(s.area, [1, 1]);  s.sectionBar(a, 'Market reality'); ...
//   await deck.save('out/deck.pptx');
const fs = require('fs');
const path = require('path');
const PptxGenJS = require('pptxgenjs');
const { resolvePalette } = require('./palettes');
const T = require('./templates');
const txt = require('./text');
const icons = require('./icons');

const { W, H } = T;

// Default icon set: self-coloured navy-outline PNGs, drawn bare (no disc or box behind them).
const COLOR_DIR = path.join(__dirname, '..', 'assets', 'icons-color');
const COLOR_SET = JSON.parse(fs.readFileSync(path.join(COLOR_DIR, 'map.json'), 'utf8'));
// PNGs are fetched per user by tools/setup-icons.js, so they are not redistributed with the skill
const ICON_CACHE = process.env.CASECOMP_ICONS || path.join(require('os').homedir(), '.cache', 'betterppts', 'icons');

// ---------------------------------------------------------------- geometry helpers
function R(x, y, w, h) { return { x, y, w, h }; }
function inset(r, dx, dy = dx) { return R(r.x + dx, r.y + dy, Math.max(0, r.w - 2 * dx), Math.max(0, r.h - 2 * dy)); }
function weights(spec) { return typeof spec === 'number' ? Array(spec).fill(1) : spec; }
function cols(r, spec = 2, gap = 0.15) {
  const ws = weights(spec), tot = ws.reduce((a, b) => a + b, 0), avail = r.w - gap * (ws.length - 1);
  let x = r.x; return ws.map(w => { const c = R(x, r.y, avail * w / tot, r.h); x += c.w + gap; return c; });
}
function rows(r, spec = 2, gap = 0.12) {
  const ws = weights(spec), tot = ws.reduce((a, b) => a + b, 0), avail = r.h - gap * (ws.length - 1);
  let y = r.y; return ws.map(w => { const c = R(r.x, y, r.w, avail * w / tot); y += c.h + gap; return c; });
}
// Split off a fixed-height strip from the top: returns [top, rest]
function take(r, h, gap = 0.08) { return [R(r.x, r.y, r.w, h), R(r.x, r.y + h + gap, r.w, Math.max(0, r.h - h - gap))]; }
// Split off a fixed-height strip from the bottom: returns [rest, bottom]
function takeBottom(r, h, gap = 0.08) { return [R(r.x, r.y, r.w, Math.max(0, r.h - h - gap)), R(r.x, r.y + r.h - h, r.w, h)]; }
function grid(r, nc, nr, gx = 0.12, gy = gx) { return rows(r, nr, gy).flatMap(row => cols(row, nc, gx)); }

// ---------------------------------------------------------------- typography
function makeSizes(body) {
  const b = body;
  return { title: b + 10, subtitle: b + 1, bar: b, body: b, small: Math.max(8, b - 1.5), caption: Math.max(8, b - 3), tiny: 8, kpi: b + 9, footer: 9, big: b + 16 };
}

// ---------------------------------------------------------------- Slide wrapper
class Slide {
  constructor(deck, slide, num, info = {}) {
    this.deck = deck; this.slide = slide; this.num = num; this.info = info;
    this.ctx = deck.ctx; this.area = R(0.25, 1.0, W - 0.5, 6.0);
  }
  get pres() { return this.deck.pres; }
  warn(msg) { this.deck.warnings.push(`slide ${this.num}${this.info.title ? ` "${String(this.info.title).slice(0, 40)}"` : ''}: ${msg}`); }

  measureW(str, size, bold) { return txt.textWidthIn(txt.stripMarkup(String(str)), size, bold, this.ctx.font.face); }
  measureH(content, w, size, opts = {}) { return txt.measure(content, { w, size, face: this.ctx.font.face, ...opts }).h; }

  // --- primitives ------------------------------------------------------------
  rect(r, o = {}) { return this.shape(o.radius ? 'roundRect' : 'rect', r, o); }
  shape(kind, r, o = {}) {
    const opts = { x: r.x, y: r.y, w: r.w, h: r.h };
    opts.fill = o.fill ? { color: o.fill, transparency: o.transparency || 0 } : { type: 'none' };
    opts.line = o.line ? { color: o.line, width: o.lineW || 0.75, dashType: o.dash ? 'dash' : 'solid' } : { type: 'none' };
    if (o.radius) opts.rectRadius = o.radius;
    if (o.rotate) opts.rotate = o.rotate;
    if (o.flipH) opts.flipH = true;
    if (o.flipV) opts.flipV = true;
    if (o.angleRange) opts.angleRange = o.angleRange;
    if (o.arcThicknessRatio) opts.arcThicknessRatio = o.arcThicknessRatio;
    if (o.shadow) opts.shadow = { type: 'outer', color: '000000', opacity: 0.18, blur: 4, offset: 1.5, angle: 90 };
    if (o.name) opts.objectName = o.name;
    this.slide.addShape(kind, opts);
    return r;
  }
  line(x1, y1, x2, y2, o = {}) {
    const line = { color: o.color || this.ctx.pal.line, width: o.w || 0.75 };
    if (o.dash) line.dashType = o.dash === true ? 'dash' : o.dash;
    if (o.arrow) line.endArrowType = o.arrow === true ? 'triangle' : o.arrow;
    if (o.startArrow) line.beginArrowType = o.startArrow === true ? 'triangle' : o.startArrow;
    this.slide.addShape('line', { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1, line });
  }
  // Text with markup. o: size, bold, italic, color, align, valign, fill, line, lineW, radius, margin(pt|[l,r,b,t]),
  //   bullet, paraSpaceAfter, caps, font, fit(true = shrink to fit, default true), min, shape, lineSpacing
  text(r, content, o = {}) {
    const { pal, fs, font } = this.ctx;
    let size = o.size || fs.body;
    if (o.caps) content = Array.isArray(content) ? content.map(c => typeof c === 'string' ? c.toUpperCase() : { ...c, text: String(c.text).toUpperCase() }) : String(content).toUpperCase();
    const marginPt = o.margin == null ? 3 : (Array.isArray(o.margin) ? Math.max(o.margin[0], o.margin[1]) : o.margin);
    const mopts = { w: r.w, size, bold: o.bold, face: font.face, marginPt, paraSpaceAfter: o.paraSpaceAfter || 0, bullet: o.bullet, lineSpacing: (o.lineSpacing || 1) * 1.2 };
    if (o.fit !== false) {
      const min = o.min || Math.max(7.5, size - 2.5);
      let m = txt.measure(content, mopts);
      while (m.h > r.h + 0.02 && size > min) { size -= 0.5; m = txt.measure(content, { ...mopts, size }); }
      if (m.h > r.h + 0.04) this.warn(`text may overflow (${m.h.toFixed(2)}in needed, ${r.h.toFixed(2)}in box): "${txt.stripMarkup(Array.isArray(content) ? (content[0].text || content[0]) : content).slice(0, 50)}"`);
    }
    const runs = txt.toRuns(content, { pal, bullet: o.bullet, paraSpaceAfter: o.paraSpaceAfter, align: o.align });
    const opts = {
      x: r.x, y: r.y, w: r.w, h: r.h, fontFace: o.font || font.face, fontSize: size, color: o.color || pal.text,
      bold: !!o.bold, italic: !!o.italic, align: o.align || 'left', valign: o.valign || 'top',
      margin: Array.isArray(o.margin) ? o.margin : [marginPt, marginPt, marginPt * 0.6, marginPt * 0.6], isTextBox: true,
    };
    if (o.lineSpacing) opts.lineSpacingMultiple = o.lineSpacing;
    if (o.fill) opts.fill = { color: o.fill, transparency: o.transparency || 0 };
    if (o.line) opts.line = { color: o.line, width: o.lineW || 0.75, dashType: o.dash ? 'dash' : 'solid' };
    if (o.radius) { opts.shape = 'roundRect'; opts.rectRadius = o.radius; }
    else if (o.shape) opts.shape = o.shape;
    if (o.rotate) opts.rotate = o.rotate;
    if (o.charSpacing) opts.charSpacing = o.charSpacing;
    if (o.hyperlink) opts.hyperlink = { url: o.hyperlink };
    this.slide.addText(runs, opts);
    return { ...r, size };
  }
  // Image: fit 'contain' (default) keeps the whole image inside r; 'cover' crops to fill r.
  image(r, file, o = {}) {
    if (!file || !fs.existsSync(file)) { this.warn(`image not found: ${file}`); this.rect(r, { fill: this.ctx.pal.faint, line: this.ctx.pal.line, dash: true }); this.text(r, `[image: ${path.basename(String(file))}]`, { size: 9, color: this.ctx.pal.grey, align: 'center', valign: 'middle', fit: false }); return r; }
    const { w: iw, h: ih } = imageSize(file);
    const opts = { path: file, x: r.x, y: r.y, w: r.w, h: r.h };
    if (o.fit === 'cover') opts.sizing = { type: 'cover', w: r.w, h: r.h };
    else if (o.fit !== 'stretch' && iw && ih) {
      const sc = Math.min(r.w / iw, r.h / ih), w = iw * sc, h = ih * sc;
      opts.w = w; opts.h = h;
      opts.x = o.align === 'left' ? r.x : o.align === 'right' ? r.x + r.w - w : r.x + (r.w - w) / 2;
      opts.y = o.valign === 'top' ? r.y : r.y + (r.h - h) / 2;
    }
    if (o.circle) opts.rounding = true;
    if (o.transparency) opts.transparency = o.transparency;
    if (o.link) opts.hyperlink = { url: o.link };
    this.slide.addImage(opts);
    return { x: opts.x, y: opts.y, w: opts.w, h: opts.h };
  }
  // Icon (UIcon name, 'sr:name', or PNG path). Rendered at save time. o: color, circle (fill color), ring (line color), pad
  icon(ref, r, o = {}) {
    // colour set: swap the name for its PNG and drop discs/rings. Asking for a white icon means a dark
    // background, where navy outlines vanish, so that case stays a white UIcon.
    if (this.deck.iconSet === 'color' && !icons.isFile(ref) && !(o.color === 'FFFFFF' && !o.circle)) {
      const file = this.deck.colorIcon(ref);
      if (file) { ref = file; o = { ...o, circle: false, ring: false }; }
      else this.warn(`no colour icon (run engine/tools/setup-icons.js once) for "${ref}" - use a name from engine/assets/icons-color/map.json, or add one (reference/assets.md)`);
    }
    const d = Math.min(r.w, r.h), x = r.x + (r.w - d) / 2, y = r.y + (r.h - d) / 2;
    let color = o.color || this.ctx.pal.primary, pad = 0;
    if (o.circle || o.ring) {
      this.shape('ellipse', R(x, y, d, d), { fill: o.circle || null, line: o.ring || null, lineW: 1.25 });
      pad = d * (o.pad == null ? 0.22 : o.pad);
      if (o.circle && !o.color) color = this.ctx.pal.onPrimary;
    }
    if (!icons.isFile(ref) && !icons.exists(ref)) { this.warn(`unknown icon "${ref}" (run: node engine/tools/icons.js search <word>)`); return; }
    this.deck.pendingIcons.push({ slide: this.slide, ref, color, r: R(x + pad, y + pad, d - 2 * pad, d - 2 * pad) });
  }
  notes(t) { this.slide.addNotes(t); }
}

// Read PNG/JPEG pixel size without dependencies.
function imageSize(file) {
  try {
    const b = fs.readFileSync(file);
    if (b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1], len = b.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
        i += 2 + len;
      }
    }
  } catch (e) { /* ignore */ }
  return { w: 0, h: 0 };
}

// ---------------------------------------------------------------- Deck
class Deck {
  constructor(o = {}) {
    this.template = o.template || 'classic';
    if (!T.HEADERS[this.template]) throw new Error(`Unknown template "${this.template}". Use: ${Object.keys(T.TEMPLATES).join(', ')}`);
    const pal = resolvePalette(o.palette);
    if (pal.accent && require('./palettes').luminance(pal.accent) > 0.5) pal.accentText = pal.primary; // yellow accent -> keep text readable
    const face = (o.font && o.font.face) || 'Open Sans';
    const body = (o.font && o.font.size) || 12;
    // skin: body styling of the template; o.skin overrides per key, e.g. { bar: { frame: null }, listCircle: 'primary' }
    this.iconSet = o.iconSet || 'color';
    if (!['color', 'line'].includes(this.iconSet)) throw new Error(`Unknown iconSet "${this.iconSet}". Use: color, line`);
    this.iconMap = o.iconMap || {};
    let base = T.SKINS[this.template];
    // navy-outline icons need light section bars
    if (this.iconSet === 'color' && base.bar && base.bar.fill) base = { ...base, bar: { ...base.bar, fill: 'tint2', text: 'primary' } };
    const ov = o.skin || {};
    const skin = {};
    for (const k of new Set([...Object.keys(base), ...Object.keys(ov)])) {
      skin[k] = base[k] && typeof base[k] === 'object' && ov[k] && typeof ov[k] === 'object' ? { ...base[k], ...ov[k] } : (k in ov ? ov[k] : base[k]);
    }
    this.ctx = { pal, font: { face, head: (o.font && o.font.head) || face }, fs: makeSizes(body), skin, deck: this };
    this.sections = o.sections || [];
    this.logo = o.logo || null;
    this.pageNumbers = o.pageNumbers != null ? o.pageNumbers : T.TEMPLATES[this.template].pageNumbers;
    this.titleStyle = o.titleStyle || T.TEMPLATES[this.template].titleStyle;
    // default: next to the deck script, so running it from any cwd reuses the same cache
    this.cacheDir = o.cacheDir || path.join(require.main && require.main.filename ? path.dirname(require.main.filename) : process.cwd(), '.cache', 'icons');
    this.pres = new PptxGenJS();
    this.pres.layout = 'LAYOUT_WIDE';
    this.pres.theme = { headFontFace: this.ctx.font.head, bodyFontFace: face };
    if (o.title) this.pres.title = o.title;
    if (o.author) this.pres.author = o.author;
    this.pendingIcons = []; this.warnings = []; this.count = 0; this.info = o;
  }
  // PNG for an icon name in the colour set (or in createDeck({ iconMap })), else null
  colorIcon(ref) {
    const name = String(ref).replace(/^[a-z]{2}:/, '');
    if (this.iconMap[name]) return this.iconMap[name];
    const id = COLOR_SET.icons[name];
    const file = id && path.join(ICON_CACHE, `icon-${id}.png`);
    return file && fs.existsSync(file) ? file : null;
  }
  // attribution entry for the appendix: s.links(r, [..., deck.iconCredit()])
  iconCredit() { return this.iconSet === 'color' ? COLOR_SET.credit : { text: 'Icons: Flaticon UIcons', url: 'https://www.flaticon.com/uicons' }; }
  // place a photo cropped to exactly fill r (nothing stretched)
  async photo(slide, r, file) {
    if (!fs.existsSync(file)) return slide.image(r, file);
    fs.mkdirSync(this.cacheDir, { recursive: true });
    const w = Math.round(r.w * 220), h = Math.round(r.h * 220);
    const out = path.join(this.cacheDir, `photo-${path.basename(file).replace(/\W+/g, '_')}-${w}x${h}.jpg`);
    await require('sharp')(file).rotate().resize(w, h, { fit: 'cover', position: 'attention' }).jpeg({ quality: 86 }).toFile(out);
    return slide.image(r, out);
  }
  _new(info) { this.count++; const sl = this.pres.addSlide(); sl.background = { color: 'FFFFFF' }; return new Slide(this, sl, this.count, info); }

  titleSlide(info = {}) {
    const s = this._new({ title: 'Title' });
    (T.TITLES[info.style || this.titleStyle])(s, info, false);
    this.titleInfo = info; return s;
  }
  closingSlide(info = {}) {
    const s = this._new({ title: 'Closing' });
    (T.TITLES[info.style || this.titleStyle])(s, { ...(this.titleInfo || {}), ...info }, true);
    return s;
  }
  // Content slide with template header + runner. o: title, subtitle, section, logo, source, noFooter
  contentSlide(o = {}) {
    const s = this._new(o);
    const top = T.HEADERS[this.template](s, { title: o.title || '', subtitle: o.subtitle, logo: o.logo === undefined ? this.logo : o.logo });
    const num = this.count - 1; // title slide is not numbered
    if (!o.noFooter) T.FOOTERS[this.template](s, { sections: o.sections || this.sections, active: o.section, num, pageNumbers: this.pageNumbers });
    let bottom = o.noFooter ? 7.3 : T.FY - 0.1;
    if (o.source) {
      s.text(R(0.25, bottom - 0.2, W - 0.5, 0.2), o.source, { size: 7.5, italic: true, color: this.ctx.pal.grey, align: 'right', valign: 'bottom', margin: 0, fit: true, min: 6.5 });
      bottom -= 0.24;
    }
    s.area = R(0.25, top, W - 0.5, bottom - top);
    return s;
  }
  blankSlide(o = {}) { return this._new(o); }

  async save(file) {
    for (const p of this.pendingIcons) {
      try {
        const png = await icons.render(p.ref, p.color, this.cacheDir);
        p.slide.addImage({ path: png, x: p.r.x, y: p.r.y, w: p.r.w, h: p.r.h });
      } catch (e) { this.warnings.push(`icon ${p.ref}: ${e.message}`); }
    }
    fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    await this.pres.writeFile({ fileName: file });
    await applyThemeColors(file, this.ctx.pal, this.ctx.font);
    if (this.warnings.length) {
      console.log(`\n${this.warnings.length} warning(s):`);
      for (const w of this.warnings) console.log('  - ' + w);
    } else console.log('No layout warnings.');
    console.log(`Saved ${file} (${this.count} slides)`);
    return file;
  }
}

// Write palette into the theme so PowerPoint's color picker shows the deck colors.
async function applyThemeColors(file, pal, font) {
  const JSZip = require('jszip');
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const name = Object.keys(zip.files).find(n => /^ppt\/theme\/theme\d+\.xml$/.test(n));
  if (!name) return;
  let xml = await zip.file(name).async('string');
  const set = { dk2: pal.primary, lt2: pal.tint, accent1: pal.primary, accent2: pal.accent, accent3: pal.mid, accent4: pal.tint2, accent5: pal.dark, accent6: pal.grey };
  for (const [k, v] of Object.entries(set)) {
    xml = xml.replace(new RegExp(`<a:${k}>[\\s\\S]*?</a:${k}>`), `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`);
  }
  zip.file(name, xml);
  // Re-pack without directory entries (folder entries break cloud open / co-editing in Office).
  const clean = new JSZip();
  for (const [n, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    clean.file(n, await entry.async('nodebuffer'), { createFolders: false });
  }
  fs.writeFileSync(file, await clean.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

function createDeck(o) { return new Deck(o); }

module.exports = { createDeck, Deck, Slide, R, inset, cols, rows, take, takeBottom, grid, W, H, imageSize };
require('./components'); // attaches components to Slide.prototype
