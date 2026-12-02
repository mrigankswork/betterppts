// Building blocks seen across the winning decks. Each is a method on Slide: s.<name>(rect, data, opts).
// Components that stack return the rectangle left below them, so you can chain:
//   let r = s.sectionBar(col, 'Market reality');  r = s.kpiStrip(ck.take(r, 0.8)[0], kpis) ...
const { Slide, R, inset, cols, rows, take } = require('./casekit');
const { mix } = require('./palettes');
const P = Slide.prototype;

function pc(s) { return s.ctx.pal; }
function f(s) { return s.ctx.fs; }
const deg = a => a;

// Template skin (see templates.js SKINS): how bars, boxes, panels, tables and icon circles look.
function skin(s) { return s.ctx.skin; }
// Resolve a skin colour key: palette key | 'white' | hex | null/'none'
function col(pal, k) {
  if (!k || k === 'none') return null;
  if (k === 'white') return 'FFFFFF';
  if (pal[k]) return pal[k];
  return String(k).replace('#', '');
}

// ---------------------------------------------------------------- bars, panels, text blocks
// Section header for a block. Its look comes from the template skin:
//   classic/policy/spotlight: solid bar with white caps; chevron: cyan bar inside a dashed frame;
//   blueprint: grey-blue card with a bold sentence-case heading.
// o.style (solid|tint|dark|accent|outline|text|mid) forces a plain bar and ignores the skin.
// o.num: number badge ; o.icon ; o.h ; o.align ; o.frame:false to skip the skin's frame/card.
// Returns the rect below the header (inside the frame/card when there is one).
P.sectionBar = function (r, label, o = {}) {
  const pal = pc(this), fs = f(this);
  const sk = o.style ? { style: o.style } : skin(this).bar;
  const size = o.size || fs.bar + (sk.size || 0);
  const h0 = o.h || Math.max(0.28, (size * 1.55) / 72 + 0.06) + (sk.hAdd || 0);
  const frame = o.frame === false ? null : sk.frame;
  let fill, color;
  if (o.style) {
    const st = o.style;
    fill = { solid: pal.primary, tint: pal.tint, dark: pal.dark, accent: pal.accent, outline: null, text: null, mid: pal.mid }[st];
    color = { solid: pal.onPrimary, tint: pal.primary, dark: 'FFFFFF', accent: pal.onAccent, outline: pal.primary, text: pal.primary, mid: 'FFFFFF' }[st];
  } else { fill = col(pal, sk.fill); color = col(pal, sk.text) || pal.primary; }
  const caps = o.caps != null ? o.caps : (sk.caps != null ? sk.caps : true);
  const gap = o.gap == null ? 0.06 : o.gap;
  let box = r, pad = 0;
  if (frame === 'card') { pad = sk.pad || 0.1; this.rect(r, { fill: col(pal, sk.cardFill) || pal.tint, radius: sk.radius }); box = R(r.x + pad, r.y + 0.04, r.w - 2 * pad, r.h - 0.04 - pad); }
  else if (frame === 'dash' || frame === 'solid') { pad = 0.07; this.rect(r, { line: col(pal, sk.frameColor) || pal.mid, lineW: 1, dash: frame === 'dash' }); box = R(r.x + pad, r.y + pad, r.w - 2 * pad, r.h - 2 * pad); }
  const bar = R(box.x, box.y, box.w, h0);
  if (fill) this.rect(bar, { fill, line: o.style === 'outline' ? pal.primary : null, lineW: 1, radius: sk.radius && frame !== 'card' ? sk.radius : undefined });
  let tx = bar.x, tw = bar.w;
  if (o.num != null) {
    const d = Math.min(h0 * 0.78, 0.3);
    const light = !!fill && fill !== pal.tint && fill !== pal.tint2;
    this.shape('ellipse', R(bar.x + (fill ? 0.07 : 0), bar.y + (h0 - d) / 2, d, d), { fill: light ? 'FFFFFF' : pal.primary });
    this.text(R(bar.x + (fill ? 0.07 : 0), bar.y + (h0 - d) / 2, d, d), String(o.num), { size: Math.min(fs.bar, d * 50), bold: true, color: light ? (fill === pal.mid ? pal.mid : pal.primary) : 'FFFFFF', align: 'center', valign: 'middle', margin: 0, fit: false });
    const used = d + (fill ? 0.12 : 0.08); tx += used; tw -= used;
  }
  if (o.icon) { this.icon(o.icon, R(bar.x + bar.w - h0 - 0.04, bar.y + 0.03, h0 - 0.06, h0 - 0.06), { color }); tw -= h0; }
  const align = o.align || sk.align || (o.num != null ? 'left' : 'center');
  this.text(R(tx, bar.y, tw, h0), caps ? String(label).toUpperCase() : label, { size, bold: true, color, align, valign: 'middle', margin: fill ? [4, 4, 0, 0] : [0, 4, 0, 0], min: 8 });
  if (!fill && sk.rule) this.line(bar.x, bar.y + h0, bar.x + bar.w, bar.y + h0, { color: col(pal, sk.rule), w: 0.75 });
  return R(box.x, bar.y + h0 + gap, box.w, Math.max(0, box.y + box.h - (bar.y + h0 + gap)));
};

// Smaller header inside a block. Skin decides: tint2 strip (classic/policy), accent strip (spotlight),
// dark rounded strip (chevron), bold text (blueprint). o.style forces the old tinted bar.
P.subBar = function (r, label, o = {}) {
  if (o.style) return this.sectionBar(r, label, { h: o.h || 0.28, size: o.size || f(this).small, frame: false, ...o });
  const pal = pc(this), fs = f(this), sk = skin(this).sub;
  const h = o.h || 0.28;
  const fill = col(pal, sk.fill), color = col(pal, sk.text) || pal.primary;
  const bar = R(r.x, r.y, r.w, h);
  if (fill) this.rect(bar, { fill, radius: sk.radius });
  const caps = o.caps != null ? o.caps : sk.caps;
  this.text(bar, caps ? String(label).toUpperCase() : label, { size: o.size || fs.small + (sk.size || 0), bold: true, color, align: o.align || sk.align || 'center', valign: 'middle', margin: fill ? [4, 4, 0, 0] : [0, 4, 0, 0], min: 7.5 });
  if (!fill && sk.rule) this.line(bar.x, bar.y + h, bar.x + bar.w, bar.y + h, { color: col(pal, sk.rule), w: 0.75 });
  const g = o.gap == null ? 0.05 : o.gap;
  return R(r.x, r.y + h + g, r.w, Math.max(0, r.h - h - g));
};

// Box. o.fill: 'tint'|'white'|'none'|hex ; o.border: true|'primary'|hex|false ; o.dash ; o.radius. Defaults from skin.
P.panel = function (r, o = {}) {
  const pal = pc(this), sk = skin(this).panel;
  const fill = o.fill === undefined ? col(pal, sk.fill) : o.fill === 'none' ? null : o.fill === 'white' ? 'FFFFFF' : o.fill === 'tint' ? pal.tint : o.fill;
  const line = o.border === undefined ? col(pal, sk.line) : o.border === false ? null : o.border === true ? pal.line : col(pal, o.border);
  this.rect(r, { fill, line, lineW: o.lineW || sk.lineW || 0.75, dash: o.dash != null ? o.dash : sk.dash, radius: o.radius != null ? o.radius : sk.radius, shadow: o.shadow });
  return inset(r, o.pad == null ? 0.08 : o.pad);
};

// Bordered text box (most common element in dense consulting slides). Border/fill default from skin.
P.box = function (r, content, o = {}) {
  const pal = pc(this), sk = skin(this).box;
  const bc = o.border === undefined || o.border === true ? (col(pal, sk.line) || (o.border === true ? pal.line : null)) : o.border === false ? null : col(pal, o.border);
  const fc = o.fill === undefined ? col(pal, sk.fill) : o.fill === 'tint' ? pal.tint : o.fill === 'white' ? 'FFFFFF' : o.fill;
  return this.text(r, content, { ...o, line: bc, fill: fc, lineW: o.lineW || sk.lineW, dash: o.dash != null ? o.dash : sk.dash, radius: o.radius != null ? o.radius : sk.radius,
    size: o.size || f(this).small, valign: o.valign || 'middle', align: o.align || 'left', margin: o.margin == null ? 4 : o.margin });
};

P.bullets = function (r, items, o = {}) {
  return this.text(r, items, { bullet: true, paraSpaceAfter: o.paraSpaceAfter == null ? 3 : o.paraSpaceAfter, size: o.size || f(this).body, ...o });
};

P.label = function (r, t, o = {}) {
  return this.text(r, t, { size: o.size || f(this).small, bold: true, color: o.color || pc(this).primary, caps: o.caps !== false, valign: o.valign || 'bottom', margin: 0, ...o });
};

P.note = function (r, t, o = {}) {
  return this.text(r, t, { size: o.size || f(this).caption, italic: true, color: pc(this).grey, valign: o.valign || 'top', ...o });
};

P.callout = function (r, t, o = {}) {
  const pal = pc(this);
  const st = o.style || 'accent';
  const fill = { accent: pal.accent, primary: pal.primary, tint: pal.tint, dark: pal.dark }[st] || st;
  const color = { accent: pal.onAccent, primary: pal.onPrimary, tint: pal.primary, dark: 'FFFFFF' }[st] || pal.text;
  let tr = r;
  this.rect(r, { fill, radius: o.radius, line: o.border });
  if (o.icon) { const d = Math.min(r.h - 0.1, 0.5); this.icon(o.icon, R(r.x + 0.1, r.y + (r.h - d) / 2, d, d), { color }); tr = R(r.x + d + 0.15, r.y, r.w - d - 0.2, r.h); }
  this.text(tr, t, { size: o.size || f(this).body, bold: o.bold !== false, italic: o.italic, color, align: o.align || 'center', valign: 'middle' });
  return r;
};

P.quote = function (r, t, o = {}) {
  const pal = pc(this);
  this.text(R(r.x, r.y - 0.08, 0.5, 0.6), '“', { size: 40, bold: true, color: pal.accentText || pal.accent, fit: false, margin: 0 });
  return this.text(R(r.x + 0.45, r.y, r.w - 0.45, r.h), t, { size: o.size || f(this).body + 1, italic: true, bold: o.bold, color: pal.text, valign: 'middle' });
};

// Numbered circle badge
P.badge = function (x, y, d, n, o = {}) {
  const pal = pc(this);
  this.shape('ellipse', R(x, y, d, d), { fill: o.fill || pal.primary, line: o.line });
  this.text(R(x, y, d, d), String(n), { size: o.size || Math.max(8, d * 40), bold: true, color: o.color || pal.onPrimary, align: 'center', valign: 'middle', margin: 0, fit: false });
};

// ---------------------------------------------------------------- numbers
// Row of big numbers: items [{value, label, icon}] ; o.dividers (default true), o.boxed, o.valueColor
P.kpiStrip = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const cs = cols(r, items.length, o.boxed ? 0.1 : 0);
  items.forEach((it, i) => {
    const c = cs[i];
    if (o.boxed) this.rect(c, { fill: pal.tint });
    if (i > 0 && o.dividers !== false && !o.boxed) this.line(c.x, c.y + 0.06, c.x, c.y + c.h - 0.06, { color: pal.line, w: 0.75 });
    const vh = c.h * 0.58;
    this.text(R(c.x + 0.05, c.y, c.w - 0.1, vh), it.value, { size: o.valueSize || fs.kpi, bold: true, color: o.valueColor || pal.primary, align: 'center', valign: 'bottom', margin: 0, min: 12 });
    this.text(R(c.x + 0.05, c.y + vh, c.w - 0.1, c.h - vh), it.label, { size: o.labelSize || fs.caption, color: pal.text, align: 'center', valign: 'top', margin: [2, 2, 0, 2], min: 7 });
  });
  return r;
};

P.statCard = function (r, it, o = {}) {
  const pal = pc(this), fs = f(this);
  this.rect(r, { fill: o.fill || pal.tint, line: o.border });
  let x = r.x + 0.08;
  if (it.icon) { const d = Math.min(r.h - 0.16, 0.6); this.icon(it.icon, R(x, r.y + (r.h - d) / 2, d, d), {}); x += d + 0.1; }
  const w = r.x + r.w - 0.08 - x;
  this.text(R(x, r.y + 0.04, w, r.h * 0.5), it.value, { size: o.valueSize || fs.kpi, bold: true, color: pal.primary, valign: 'bottom', margin: 0, align: o.align || 'left', min: 12 });
  this.text(R(x, r.y + r.h * 0.52, w, r.h * 0.46), it.label, { size: o.labelSize || fs.caption, color: pal.text, valign: 'top', margin: 0, align: o.align || 'left', min: 7 });
  return r;
};

// Donut with % in the middle (uses a native doughnut chart). v in 0..1
P.donutStat = function (r, v, label, o = {}) {
  const pal = pc(this), fs = f(this);
  const lh = label ? Math.min(0.45, r.h * 0.32) : 0;
  const d = Math.min(r.w, r.h - lh);
  const cr = R(r.x + (r.w - d) / 2, r.y, d, d);
  this.slide.addChart('doughnut', [{ name: 'v', labels: ['a', 'b'], values: [v, Math.max(0, 1 - v)] }], {
    x: cr.x, y: cr.y, w: cr.w, h: cr.h, holeSize: 68, chartColors: [o.color || pal.primary, o.track || pal.tint], showLegend: false,
    showValue: false, showPercent: false, showLabel: false, dataBorder: { pt: 0.5, color: 'FFFFFF' }, firstSliceAng: 0,
  });
  this.text(inset(cr, d * 0.2), o.center || `${Math.round(v * 100)}%`, { size: o.size || Math.max(9, d * 16), bold: true, color: pal.primary, align: 'center', valign: 'middle', margin: 0, fit: false });
  if (label) this.text(R(r.x, cr.y + d + 0.02, r.w, lh), label, { size: fs.caption, color: pal.text, align: 'center', valign: 'top', margin: 0, min: 7 });
  return r;
};

// Horizontal progress bars: items [{label, value(0-1), display}]
P.progressBars = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const rs = rows(r, items.length, 0.06), lw = o.labelW || r.w * 0.38, vw = o.valueW || 0.6;
  items.forEach((it, i) => {
    const row = rs[i], bh = Math.min(0.2, row.h * 0.55), by = row.y + (row.h - bh) / 2;
    this.text(R(row.x, row.y, lw, row.h), it.label, { size: o.size || fs.small, valign: 'middle', margin: 0, min: 7 });
    const bx = row.x + lw + 0.05, bw = row.w - lw - vw - 0.1;
    this.rect(R(bx, by, bw, bh), { fill: pal.tint, radius: bh / 2 });
    if (it.value > 0) this.rect(R(bx, by, Math.max(bh, bw * Math.min(1, it.value)), bh), { fill: it.color || pal.primary, radius: bh / 2 });
    this.text(R(bx + bw + 0.05, row.y, vw, row.h), it.display || `${Math.round(it.value * 100)}%`, { size: o.size || fs.small, bold: true, color: pal.primary, valign: 'middle', align: 'right', margin: 0, fit: false });
  });
  return r;
};

// ---------------------------------------------------------------- icons + text
// Vertical list: icon (in circle) + **title** + text. items [{icon, title, text}] ; o.cols, o.circle ('tint'|'primary'|false)
P.iconList = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const nc = o.cols || 1, nr = Math.ceil(items.length / nc), gap = o.gap == null ? 0.08 : o.gap;
  // o.rowH: fixed row height; the block is centred vertically (o.valign:'top' to pin it). Default: rows share the full height
  const bh = o.rowH ? Math.min(r.h, nr * o.rowH + (nr - 1) * gap) : r.h;
  const rr = o.rowH ? R(r.x, o.valign === 'top' ? r.y : r.y + (r.h - bh) / 2, r.w, bh) : r;
  const cells = rows(rr, nr, gap).flatMap(row => cols(row, nc, 0.15));
  items.forEach((it, i) => {
    const c = cells[i]; if (!c) return;
    const d = Math.min(o.iconSize || 0.55, c.h - 0.04, c.w * 0.3);
    if (it.icon) {
      const cs = o.circle === undefined ? skin(this).listCircle : o.circle;
      const ir = R(c.x, c.y + (c.h - d) / 2, d, d);
      if (cs === 'primary') this.icon(it.icon, ir, { circle: pal.primary, color: pal.onPrimary, pad: 0.2 });
      else if (cs === 'mid') this.icon(it.icon, ir, { circle: pal.mid, color: 'FFFFFF', pad: 0.2 });
      else if (cs === 'tint') this.icon(it.icon, ir, { circle: pal.tint, color: pal.primary, pad: 0.2 });
      else if (cs === 'ring') this.icon(it.icon, ir, { ring: pal.primary, color: pal.primary, pad: 0.22 });
      else this.icon(it.icon, ir, { color: pal.primary });
    }
    const tx = c.x + (it.icon ? d + 0.1 : 0), tw = c.w - (tx - c.x);
    const content = it.title ? (it.text ? [{ text: it.title, bold: true, color: o.titleColor || pal.primary }, { text: it.text }] : [{ text: it.title, bold: true, color: o.titleColor || pal.primary }]) : [{ text: it.text || '' }];
    this.text(R(tx, c.y, tw, c.h), content, { size: o.size || fs.small, valign: 'middle', margin: [2, 2, 0, 0], min: 7 });
  });
  return r;
};

// Horizontal tiles: icon on top, label under. items [{icon, label, text}] ; o.circle: 'tint'|'primary'|'ring'|false
P.iconTiles = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const cs = cols(r, items.length, o.gap == null ? 0.1 : o.gap);
  const size = o.size || fs.small, tsize = o.textSize || fs.caption;
  items.forEach((it, i) => {
    const c = cs[i];
    const hasText = !!it.text;
    const d = Math.min(o.iconSize || 0.7, c.w * 0.6, c.h * (hasText ? 0.38 : 0.55));
    const lh = Math.min((c.h - d) * (hasText ? 0.55 : 1) - 0.05, this.measureH(it.label, c.w, size, { bold: true, marginPt: 0 }) + 0.04);
    const th = hasText ? Math.min(c.h - d - lh - 0.1, this.measureH(it.text, c.w, tsize, { marginPt: 0 }) + 0.04) : 0;
    const total = d + 0.04 + lh + (hasText ? 0.04 + th : 0);
    const y0 = o.valign === 'top' ? c.y : c.y + Math.max(0, (c.h - total) / 2);
    const st = o.circle === undefined ? skin(this).tileCircle : o.circle;
    this.icon(it.icon, R(c.x + (c.w - d) / 2, y0, d, d), st === 'primary' ? { circle: pal.primary } : st === 'mid' ? { circle: pal.mid, color: 'FFFFFF' } : st === 'tint' ? { circle: pal.tint, color: pal.primary } : st === 'ring' ? { ring: pal.primary, color: pal.primary } : { color: pal.primary });
    this.text(R(c.x, y0 + d + 0.04, c.w, lh), it.label, { size, bold: true, color: o.labelColor || pal.text, align: 'center', valign: 'top', margin: 0, min: 7 });
    if (hasText) this.text(R(c.x, y0 + d + 0.08 + lh, c.w, th), it.text, { size: tsize, color: pal.text, align: 'center', valign: 'top', margin: 0, min: 7 });
  });
  return r;
};

// Colour key for maps / charts. items [{label, color}] ; o.dir: 'col' (stacked) | 'row'
P.legend = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const size = o.size || fs.caption, sq = o.box || 0.14;
  const lineH = Math.max(sq, size / 72 * 1.25) + 0.05;
  if (o.dir === 'row') {
    let x = r.x;
    items.forEach(it => {
      const w = this.measureW(it.label, size) + sq + 0.12;
      this.rect(R(x, r.y + (lineH - sq) / 2, sq, sq), { fill: String(it.color).replace('#', '') });
      this.text(R(x + sq + 0.05, r.y, w, lineH), it.label, { size, color: pal.text, valign: 'middle', margin: 0, fit: false });
      x += w + 0.18;
    });
  } else {
    items.forEach((it, i) => {
      const y = r.y + i * lineH;
      this.rect(R(r.x, y + (lineH - sq) / 2, sq, sq), { fill: String(it.color).replace('#', '') });
      this.text(R(r.x + sq + 0.06, y, r.w - sq - 0.06, lineH), it.label, { size, color: pal.text, valign: 'middle', margin: 0, min: 7 });
    });
  }
  return r;
};

// Cards with dark header and body text (BeCon "Why carbon capture?" style). items [{icon, title, text}]
P.cards = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const cs = cols(r, items.length, o.gap == null ? 0.15 : o.gap);
  items.forEach((it, i) => {
    const c = cs[i];
    const ih = it.icon ? Math.min(0.75, c.h * 0.32) : 0;
    const body = R(c.x, c.y + ih * 0.55, c.w, c.h - ih * 0.55);
    this.rect(body, { fill: o.fill || pal.primary });
    if (it.icon) this.icon(it.icon, R(c.x + (c.w - ih) / 2, c.y, ih, ih), { circle: 'FFFFFF', color: pal.primary, pad: 0.18 });
    const top = body.y + ih * 0.5 + 0.06;
    const th = Math.min(0.5, (body.h - (top - body.y)) * 0.32);
    this.text(R(c.x + 0.06, top, c.w - 0.12, th), it.title, { size: o.titleSize || fs.body, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0, min: 8 });
    if (it.text) this.text(R(c.x + 0.08, top + th + 0.04, c.w - 0.16, body.y + body.h - (top + th + 0.08)), it.text, { size: o.size || fs.small, color: 'FFFFFF', align: 'center', valign: 'top', margin: 0, min: 7 });
  });
  return r;
};

// ---------------------------------------------------------------- tables
// t: {header:[...], rows:[[...]], colW:[weights], align:[...], highlight:[rowIdx], firstColBold, zebra, size, headerFill}
P.table = function (r, t, o = {}) {
  const pal = pc(this), fs = f(this);
  const size = o.size || t.size || fs.small;
  const nCols = (t.header || t.rows[0]).length;
  const ws = t.colW || Array(nCols).fill(1); const tot = ws.reduce((a, b) => a + b, 0);
  const colW = ws.map(w => r.w * w / tot);
  const { toRuns } = require('./text');
  const cell = (v, opt) => ({ text: toRuns(v == null ? '' : String(v), { pal }), options: opt });
  const tsk = skin(this).table;
  const border = { type: 'solid', pt: tsk.borderW || 0.5, color: o.borderColor || col(pal, tsk.border) || pal.line };
  const hFill = t.headerFill || col(pal, tsk.headerFill) || pal.primary;
  const hText = t.headerText || col(pal, tsk.headerText) || pal.onPrimary;
  const out = [];
  if (t.header) out.push(t.header.map((h, j) => cell(h, { bold: true, color: hText, fill: { color: hFill }, align: 'center', valign: 'middle', fontSize: size })));
  t.rows.forEach((row, i) => {
    const hl = (t.highlight || []).includes(i);
    out.push(row.map((v, j) => cell(v, {
      bold: hl || (t.firstColBold !== false && j === 0 && o.firstColBold !== false),
      fill: { color: hl ? pal.tint2 : (t.zebra && i % 2 ? pal.tint : 'FFFFFF') },
      align: (t.align && t.align[j]) || (j === 0 ? 'left' : 'center'), valign: 'middle', fontSize: size, color: pal.text,
    })));
  });
  const n = out.length;
  // estimate heights to warn on overflow
  let need = 0;
  out.forEach(row => { let m = 0; row.forEach((c, j) => { const tt = c.text.map(x => x.text).join(''); m = Math.max(m, this.measureH(tt, colW[j], size, { marginPt: 5, bold: c.options.bold })); }); need += Math.max(m, size * 1.6 / 72); });
  if (need > r.h + 0.05) this.warn(`table needs ~${need.toFixed(2)}in, has ${r.h.toFixed(2)}in - cut rows/words or enlarge`);
  const rowH = Math.max(r.h / n, 0.18);
  this.slide.addTable(out, { x: r.x, y: r.y, w: r.w, colW, rowH: Array(n).fill(Math.min(rowH, Math.max(rowH, 0))), fontFace: this.ctx.font.face, fontSize: size, border, margin: [0.03, 0.05, 0.03, 0.05], autoPage: false });
  return r;
};

// ---------------------------------------------------------------- ratings
P.ratingDots = function (r, value, max = 5, o = {}) {
  const pal = pc(this);
  const d = Math.min(r.h * 0.8, r.w / (max * 1.35));
  const total = max * d + (max - 1) * d * 0.35;
  let x = r.x + (o.align === 'left' ? 0 : (r.w - total) / 2); const y = r.y + (r.h - d) / 2;
  for (let i = 0; i < max; i++) {
    const on = i < Math.round(value);
    if (o.icon) this.icon(o.icon, R(x, y, d, d), { color: on ? (o.color || pal.primary) : pal.tint2 });
    else this.shape('ellipse', R(x, y, d, d), { fill: on ? (o.color || pal.primary) : null, line: on ? null : pal.tint2, lineW: 1 });
    x += d * 1.35;
  }
  return r;
};

// Harvey ball, frac in 0..1
P.harvey = function (r, frac, o = {}) {
  const pal = pc(this);
  const d = Math.min(r.w, r.h), x = r.x + (r.w - d) / 2, y = r.y + (r.h - d) / 2;
  this.shape('ellipse', R(x, y, d, d), { fill: 'FFFFFF', line: o.color || pal.primary, lineW: 1 });
  if (frac >= 0.999) this.shape('ellipse', R(x, y, d, d), { fill: o.color || pal.primary });
  else if (frac > 0.001) this.shape('pie', R(x, y, d, d), { fill: o.color || pal.primary, angleRange: [270, (270 + 360 * frac) % 360] });
  return r;
};

// Rising blocks meter (Case 180 "feasibility" bars). value 0..max
P.meter = function (r, value, max = 5, o = {}) {
  const pal = pc(this);
  const bw = Math.min(r.w / (max * 1.15), r.h * 0.9), gap = bw * 0.15;
  const total = max * bw + (max - 1) * gap; let x = r.x + (r.w - total) / 2;
  const bh = Math.min(r.h * 0.85, bw * 1.6), y = r.y + (r.h - bh) / 2;
  for (let i = 0; i < max; i++) {
    const on = i < Math.round(value);
    this.rect(R(x, y, bw, bh), { fill: on ? mix(pal.tint2, pal.primary, max > 1 ? i / (max - 1) : 1) : pal.faint });
    x += bw + gap;
  }
  return r;
};

// Semicircle gauge red-amber-green with needle; v in 0..1
P.gauge = function (r, v, o = {}) {
  const pal = pc(this);
  const d = Math.min(r.w, r.h * 2 * 0.95), x = r.x + (r.w - d) / 2, y = r.y + (r.h - d / 2) / 2;
  const segs = o.colors || [pal.bad, 'F28C28', pal.warn, '9BC53D', pal.good];
  segs.forEach((c, i) => this.shape('blockArc', R(x, y, d, d), { fill: c, angleRange: [180 + i * 180 / segs.length, 180 + (i + 1) * 180 / segs.length], arcThicknessRatio: 0.32 }));
  const cx = x + d / 2, cy = y + d / 2, len = d * 0.42, a = Math.PI * (1 - Math.max(0, Math.min(1, v)));
  this.line(cx, cy, cx + len * Math.cos(a), cy - len * Math.sin(a), { color: pal.text, w: 2.25 });
  const k = d * 0.09; this.shape('ellipse', R(cx - k / 2, cy - k / 2, k, k), { fill: pal.text });
  return r;
};

function levelColor(pal, v) {
  const s = String(v).toLowerCase();
  if (/very high|high|strong|yes/.test(s)) return pal.bad === 'D64541' && false ? pal.bad : pal.primary;
  if (/medium|moderate|mid/.test(s)) return pal.warn;
  return pal.grey;
}

// Strategy evaluation matrix (Case 180 / MarkOn / Conquonomics RICE).
// m: {criteria:[{name, type}], rows:[{name, values:[...]}], groupLabel, rowHeader}
// types: bars (0-5) | dots (0-5) | harvey (0-1) | gauge (0-1) | level (High/Medium/Low) | number | text | check (true/false)
P.assessment = function (r, m, o = {}) {
  const pal = pc(this), fs = f(this);
  const nameW = o.nameW || Math.min(2.3, r.w * 0.2);
  const hasGroup = m.groupLabel !== false;
  const gh = hasGroup ? 0.3 : 0, hh = o.headerH || 0.42;
  const crit = m.criteria;
  const ccs = cols(R(r.x + nameW + 0.1, r.y, r.w - nameW - 0.1, r.h), crit.map(c => c.w || 1), 0.06);
  // header
  this.text(R(r.x, r.y, nameW, gh + hh), m.rowHeader || 'STRATEGIES', { size: fs.body, bold: true, color: pal.onPrimary, fill: pal.primary, align: 'center', valign: 'middle', caps: true });
  if (hasGroup) {
    const last = crit[crit.length - 1];
    const span = last.separate ? ccs.slice(0, -1) : ccs;
    const gx0 = span[0].x, gx1 = span[span.length - 1].x + span[span.length - 1].w;
    this.text(R(gx0, r.y, gx1 - gx0, gh - 0.03), m.groupLabel || 'PARAMETERS OF ASSESSMENT', { size: fs.caption, bold: true, color: pal.onPrimary, fill: pal.primary, align: 'center', valign: 'middle', margin: 0 });
  }
  crit.forEach((c, j) => {
    const cc = ccs[j];
    const top = c.separate ? r.y : r.y + gh;
    const hgt = c.separate ? gh + hh : hh;
    this.text(R(cc.x, top, cc.w, hgt), c.name, { size: fs.small, bold: true, color: c.separate ? pal.onPrimary : pal.primary, fill: c.separate ? pal.primary : pal.tint, align: 'center', valign: 'middle', min: 7 });
  });
  const body = R(r.x, r.y + gh + hh + 0.06, r.w, r.h - gh - hh - 0.06);
  const rs = rows(body, m.rows.length, 0.06);
  m.rows.forEach((row, i) => {
    const rr = rs[i];
    this.text(R(rr.x, rr.y + 0.02, nameW, rr.h - 0.04), row.name, { size: fs.small, bold: true, color: pal.onPrimary, fill: row.highlight ? pal.dark : pal.primary, align: 'center', valign: 'middle', min: 7 });
    if (i < m.rows.length - 1) this.line(rr.x, rr.y + rr.h + 0.03, rr.x + rr.w, rr.y + rr.h + 0.03, { color: pal.tint2, w: 0.75, dash: true });
    crit.forEach((c, j) => {
      const cc = R(ccs[j].x, rr.y + 0.03, ccs[j].w, rr.h - 0.06), v = row.values[j];
      const t = c.type || 'text';
      if (t === 'bars') this.meter(inset(cc, 0.1, 0.04), v, c.max || 5);
      else if (t === 'dots') this.ratingDots(inset(cc, 0.08, 0.06), v, c.max || 5);
      else if (t === 'harvey') this.harvey(inset(cc, 0.05, 0.04), v);
      else if (t === 'gauge') this.gauge(inset(cc, 0.05, 0.02), v);
      else if (t === 'check') this.icon(v ? 'sr:check-circle' : 'sr:cross-circle', inset(cc, 0.05, Math.max(0.04, cc.h * 0.2)), { color: v ? pal.good : pal.bad });
      else if (t === 'level') this.text(cc, String(v), { size: fs.body + 1, bold: true, color: c.colors ? c.colors[v] : levelColor(pal, v), align: 'center', valign: 'middle', margin: 0 });
      else if (t === 'number') this.text(cc, String(v), { size: fs.body + 4, bold: true, color: pal.text, align: 'center', valign: 'middle', margin: 0 });
      else this.text(cc, String(v == null ? '' : v), { size: fs.small, align: 'center', valign: 'middle', min: 7 });
    });
  });
  return r;
};

// Risk | Mitigation | Degree of impact. rows [{risk, icon, mitigation, impact(1-5)}]
P.riskTable = function (r, rowsData, o = {}) {
  const pal = pc(this), fs = f(this);
  const hd = o.headers || ['RISKS', 'MITIGATION', 'DEGREE OF IMPACT'];
  const [c1, c2, c3] = cols(r, o.colW || [1.1, 1.6, 1], 0.12);
  const hh = 0.32;
  [c1, c2, c3].forEach((c, j) => this.text(R(c.x, r.y, c.w, hh), hd[j], { size: fs.body, bold: true, color: pal.onPrimary, fill: pal.primary, align: 'center', valign: 'middle', caps: true }));
  this.text(R(c3.x, r.y + hh + 0.02, c3.w / 2, 0.2), 'Low', { size: fs.caption, color: pal.grey, margin: 0 });
  this.text(R(c3.x + c3.w / 2, r.y + hh + 0.02, c3.w / 2, 0.2), 'High', { size: fs.caption, color: pal.grey, align: 'right', margin: 0 });
  const body = R(r.x, r.y + hh + 0.24, r.w, r.h - hh - 0.24);
  const rs = rows(body, rowsData.length, 0.08);
  rowsData.forEach((row, i) => {
    const rr = rs[i];
    let rx = c1.x, rw = c1.w;
    if (row.icon) { const d = Math.min(rr.h * 0.8, 0.55); this.icon(row.icon, R(c1.x + c1.w - d, rr.y + (rr.h - d) / 2, d, d), {}); rw -= d + 0.06; }
    this.box(R(rx, rr.y, rw, rr.h), row.risk, { bold: true, align: 'center', border: pal.text, size: fs.small });
    this.box(R(c2.x, rr.y, c2.w, rr.h), row.mitigation, { align: 'center', border: pal.text, size: fs.caption + 0.5 });
    this.ratingDots(R(c3.x, rr.y, c3.w, rr.h), row.impact, o.max || 5, { icon: o.dotIcon });
  });
  return r;
};

// ---------------------------------------------------------------- time
// Gantt-style roadmap (Macromania / Conquonomics / dot.).
// m: {periods:['Year 1',...], sub: 3, items:[{label, start, end, ongoing}], phases:[{label, from, to}] , leftLabel}
// start/end are in period units (0-based, end exclusive, fractions allowed at 1/sub).
P.roadmap = function (r, m, o = {}) {
  const pal = pc(this), fs = f(this);
  const sub = m.sub || 3, np = m.periods.length, nb = np * sub;
  const lw = o.labelW || Math.min(3.4, r.w * 0.3);
  const gx = r.x + lw + 0.1, gw = r.w - lw - 0.1 - 0.35, hh = 0.32;
  const bw = gw / nb;
  this.text(R(r.x, r.y, lw, hh), m.leftLabel || 'Strategy', { size: fs.body, bold: true, color: pal.onPrimary, fill: pal.primary, align: 'center', valign: 'middle' });
  m.periods.forEach((p, i) => this.text(R(gx + i * sub * bw, r.y, sub * bw, hh), p, { size: fs.body, bold: true, color: pal.text, align: 'center', valign: 'middle', margin: 0 }));
  const body = R(r.x, r.y + hh + 0.08, r.w, r.h - hh - 0.08);
  const rs = rows(body, m.items.length, 0.04);
  const n = m.items.length;
  m.items.forEach((it, i) => {
    const rr = rs[i], bh = Math.min(rr.h * 0.82, 0.34), by = rr.y + (rr.h - bh) / 2;
    this.text(R(r.x + 0.12, rr.y, lw - 0.12, rr.h), it.label, { size: o.size || fs.small, bold: true, color: pal.primary, valign: 'middle', margin: 0, min: 7 });
    for (let b = 0; b < nb; b++) this.rect(R(gx + b * bw + 0.02, by, bw - 0.04, bh), { fill: pal.faint });
    const s0 = Math.round(it.start * sub), e0 = Math.max(s0 + 1, Math.round(it.end * sub));
    const col = it.color || mix(pal.tint2, pal.primary, n > 1 ? i / (n - 1) : 1);
    for (let b = s0; b < Math.min(e0, nb); b++) this.rect(R(gx + b * bw + 0.02, by, bw - 0.04, bh), { fill: col });
    if (it.ongoing !== false && e0 < nb + 1) this.line(gx + e0 * bw, by + bh / 2, gx + gw + 0.3, by + bh / 2, { color: col, w: 2.5, arrow: true });
  });
  if (m.phases) {
    this.rect(R(r.x + 0.02, body.y, 0.05, body.h), { fill: pal.tint2 });
    m.phases.forEach(ph => { const yy = rs[ph.from].y; this.text(R(r.x - 0.02, yy - 0.18, lw, 0.18), ph.label, { size: fs.tiny, color: pal.grey, margin: 0, fit: false }); });
  }
  return r;
};

// Horizontal milestone timeline. items [{date, title, text, icon}]
P.timeline = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const dh = 0.4, ly = r.y + dh + 0.12;
  this.line(r.x, ly, r.x + r.w, ly, { color: pal.primary, w: 2.5, arrow: true });
  const cs = cols(R(r.x, r.y, r.w - 0.2, r.h), items.length, 0.12);
  items.forEach((it, i) => {
    const c = cs[i], cx = c.x + c.w / 2;
    this.text(R(c.x, r.y, c.w, dh), it.date, { size: fs.body + 4, bold: true, color: pal.primary, align: 'center', valign: 'bottom', margin: 0 });
    this.shape('ellipse', R(cx - 0.08, ly - 0.08, 0.16, 0.16), { fill: 'FFFFFF', line: pal.primary, lineW: 2 });
    const avail = r.y + r.h - (ly + 0.2);
    const need = this.measureH([it.title || '', it.text || ''], c.w - 0.08, o.size || fs.small, { marginPt: 3 }) + 0.12 + (it.icon ? Math.min(0.5, avail * 0.3) + 0.1 : 0);
    const card = R(c.x, ly + 0.2, c.w, o.fullHeight ? avail : Math.min(avail, Math.max(need, 0.6)));
    const content = it.title ? [{ text: it.title, bold: true, color: pal.primary }, ...(it.text ? [{ text: it.text }] : [])] : [{ text: it.text }];
    if (it.icon) { const d = Math.min(0.5, card.h * 0.3); this.icon(it.icon, R(cx - d / 2, card.y + 0.05, d, d), {}); }
    const top = it.icon ? Math.min(0.5, card.h * 0.3) + 0.1 : 0;
    this.rect(card, { fill: o.fill === false ? null : pal.tint, line: o.dash ? pal.primary : null, dash: o.dash });
    this.text(R(card.x + 0.04, card.y + top, card.w - 0.08, card.h - top), content, { size: o.size || fs.small, align: 'center', valign: 'top', min: 7 });
  });
  return r;
};

// Chevron process: header chevrons + body boxes. steps [{title, text}] ; o.headerH
P.chevrons = function (r, steps, o = {}) {
  const pal = pc(this), fs = f(this);
  const hh = o.headerH || 0.45;
  const cs = cols(r, steps.length, 0.04);
  const n = steps.length;
  steps.forEach((st, i) => {
    const c = cs[i];
    const fill = o.gradient === false ? pal.primary : mix(pal.mid, pal.primary, n > 1 ? i / (n - 1) : 1);
    this.shape(i === 0 ? 'homePlate' : 'chevron', R(c.x, c.y, c.w + 0.12, hh), { fill });
    this.text(R(c.x + (i ? 0.22 : 0.08), c.y, c.w - 0.3, hh), st.title, { size: fs.body, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0, min: 8 });
    if (st.text != null) {
      const b = R(c.x + 0.04, c.y + hh + 0.08, c.w - 0.08, c.h - hh - 0.08);
      this.rect(b, { fill: o.bodyFill === false ? null : pal.tint, line: o.bodyBorder ? pal.line : null });
      this.text(inset(b, 0.03), st.text, { size: o.size || fs.small, valign: 'top', bullet: Array.isArray(st.text), min: 7 });
    }
  });
  return r;
};

// Boxes joined by arrows. items [{title, text, icon}]
P.flow = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const aw = 0.28;
  const cs = cols(r, items.length, aw);
  items.forEach((it, i) => {
    const c = cs[i];
    this.rect(c, { fill: o.fill || pal.tint, line: o.border ? pal.primary : null });
    let y = c.y + 0.06;
    if (it.icon) { const d = Math.min(0.55, c.h * 0.35); this.icon(it.icon, R(c.x + (c.w - d) / 2, y, d, d), {}); y += d + 0.04; }
    const content = [{ text: it.title, bold: true, color: pal.primary }, ...(it.text ? [{ text: it.text }] : [])];
    this.text(R(c.x + 0.05, y, c.w - 0.1, c.y + c.h - y - 0.04), content, { size: o.size || fs.small, align: 'center', valign: it.icon ? 'top' : 'middle', min: 7 });
    if (i < items.length - 1) this.shape('rightArrow', R(c.x + c.w + 0.04, c.y + c.h / 2 - 0.12, aw - 0.08, 0.24), { fill: pal.accent });
  });
  return r;
};

// ---------------------------------------------------------------- frameworks / visuals
// 2x2 matrix. m: {x:{label, low, high}, y:{label, low, high}, quadrants:[TL, TR, BL, BR] (strings or {title,text}), points:[{label, x, y, highlight}], fills}
P.matrix2x2 = function (r, m, o = {}) {
  const pal = pc(this), fs = f(this);
  const ax = 0.35;
  const g = R(r.x + ax, r.y, r.w - ax, r.h - ax);
  const qs = [R(g.x, g.y, g.w / 2, g.h / 2), R(g.x + g.w / 2, g.y, g.w / 2, g.h / 2), R(g.x, g.y + g.h / 2, g.w / 2, g.h / 2), R(g.x + g.w / 2, g.y + g.h / 2, g.w / 2, g.h / 2)];
  const fills = m.fills || [pal.mid, pal.primary, pal.tint2, pal.mid];
  qs.forEach((q, i) => {
    this.rect(q, { fill: fills[i], line: 'FFFFFF', lineW: 2 });
    const qd = m.quadrants && m.quadrants[i];
    if (qd) {
      const dark = require('./palettes').luminance(fills[i]) < 0.4;
      const content = typeof qd === 'string' ? [{ text: qd, bold: true }] : [{ text: qd.title, bold: true }, ...(qd.text ? [{ text: qd.text }] : [])];
      if (qd.icon) { const d = Math.min(0.6, q.h * 0.3); this.icon(qd.icon, R(q.x + (q.w - d) / 2, q.y + q.h * 0.15, d, d), { color: dark ? 'FFFFFF' : pal.primary }); }
      this.text(R(q.x + 0.08, q.y + (qd.icon ? q.h * 0.5 : 0.08), q.w - 0.16, q.h * (qd.icon ? 0.45 : 0.4)), content, { size: o.size || fs.small, color: dark ? 'FFFFFF' : pal.text, align: 'center', valign: 'top', min: 7 });
    }
  });
  this.line(g.x - 0.08, g.y + g.h + 0.06, g.x - 0.08, g.y - 0.02, { color: pal.text, w: 1.25, arrow: true });
  this.line(g.x - 0.08, g.y + g.h + 0.06, g.x + g.w + 0.02, g.y + g.h + 0.06, { color: pal.text, w: 1.25, arrow: true });
  if (m.y) {
    this.text(R(r.x - g.h / 2 + 0.1, g.y + g.h / 2 - 0.12, g.h, 0.24), m.y.label, { size: fs.small, bold: true, align: 'center', valign: 'middle', rotate: 270, margin: 0, fit: false });
    if (m.y.high) this.text(R(r.x, g.y, ax - 0.1, 0.3), m.y.high, { size: fs.tiny, color: pal.grey, align: 'right', margin: 0, fit: false });
    if (m.y.low) this.text(R(r.x, g.y + g.h - 0.3, ax - 0.1, 0.3), m.y.low, { size: fs.tiny, color: pal.grey, align: 'right', valign: 'bottom', margin: 0, fit: false });
  }
  if (m.x) {
    this.text(R(g.x, g.y + g.h + 0.1, g.w, 0.24), m.x.label, { size: fs.small, bold: true, align: 'center', valign: 'middle', margin: 0 });
    if (m.x.low) this.text(R(g.x, g.y + g.h + 0.1, 1, 0.24), m.x.low, { size: fs.tiny, color: pal.grey, margin: 0, fit: false });
    if (m.x.high) this.text(R(g.x + g.w - 1, g.y + g.h + 0.1, 1, 0.24), m.x.high, { size: fs.tiny, color: pal.grey, align: 'right', margin: 0, fit: false });
  }
  (m.points || []).forEach(p => {
    const d = p.size || 0.28, px = g.x + p.x * g.w - d / 2, py = g.y + (1 - p.y) * g.h - d / 2;
    this.shape('ellipse', R(px, py, d, d), { fill: p.highlight ? pal.accent : 'FFFFFF', line: p.highlight ? pal.accent : pal.text, lineW: 1.25 });
    if (p.label) { const lw = this.measureW(p.label, fs.caption, !!p.highlight) + 0.12; this.text(R(px + d + 0.04, py + d / 2 - 0.12, lw, 0.24), p.label, { size: fs.caption, bold: !!p.highlight, color: pal.text, align: 'center', valign: 'middle', margin: 0, fit: false, fill: 'FFFFFF', transparency: 10 }); }
  });
  return r;
};

// Likelihood x impact heat grid with numbered risks (Case 180). m: {n, points:[{n, x, y}] (x,y in 0..1), xLabel, yLabel}
P.heatmap = function (r, m, o = {}) {
  const pal = pc(this), fs = f(this);
  const n = m.n || 5, ax = 0.45;
  const side = Math.min(r.w - ax, r.h - ax);
  const g = R(r.x + ax + (r.w - ax - side) / 2, r.y, side, side), c = side / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const t = (i + (n - 1 - j)) / (2 * (n - 1));
    this.rect(R(g.x + i * c, g.y + j * c, c, c), { fill: mix(pal.tint, pal.primary, t), line: 'FFFFFF', lineW: 1.5 });
  }
  this.text(R(g.x - ax / 2 - side / 2 - 0.05, g.y + side / 2 - 0.15, side, 0.3), m.yLabel || 'IMPACT', { size: fs.body, bold: true, align: 'center', rotate: 270, margin: 0, fit: false });
  this.text(R(g.x, g.y + side + 0.05, side, 0.3), m.xLabel || 'LIKELIHOOD', { size: fs.body, bold: true, align: 'center', margin: 0 });
  (m.points || []).forEach(p => {
    const d = Math.min(0.42, c * 0.7);
    this.badge(g.x + p.x * side - d / 2, g.y + (1 - p.y) * side - d / 2, d, p.n, { fill: 'FFFFFF', color: pal.primary, line: pal.primary });
  });
  return r;
};

// Nested TAM/SAM/SOM circles + callouts (BeCon). m: {tam:{value,label}, sam, som}
P.tamSamSom = function (r, m, o = {}) {
  const pal = pc(this), fs = f(this);
  const cw = Math.min(r.w * 0.58, r.h);
  const D = cw, base = r.y + (r.h + D) / 2;
  const lv = [['tam', 1, pal.tint2, pal.primary, 'Total Addressable Market (TAM)'], ['sam', 0.7, pal.mid, 'FFFFFF', 'Serviceable Addressable Market (SAM)'], ['som', 0.42, pal.primary, 'FFFFFF', 'Serviceable Obtainable Market (SOM)']];
  const cx = r.x + D / 2;
  const callX = r.x + D + 0.25, callW = r.w - D - 0.25;
  lv.forEach(([k, s, fill, tc, def], i) => {
    const d = D * s, y = base - d;
    this.shape('ellipse', R(cx - d / 2, y, d, d), { fill, line: 'FFFFFF', lineW: 1.5 });
    const ty = i === 2 ? y + d * 0.3 : y + d * 0.06;
    this.text(R(cx - d * 0.38, ty, d * 0.76, i === 2 ? d * 0.4 : (D * (lv[i][1] - (lv[i + 1] ? lv[i + 1][1] : 0))) * 0.85), (m[k] && m[k].label) || def, { size: fs.small, bold: true, color: tc, align: 'center', valign: 'middle', margin: 0, min: 7 });
    if (m[k] && m[k].value) {
      const yy = ty + 0.1, ch = Math.min(0.75, r.h / 3 - 0.12);
      const band = Math.min(r.h, D * 1.15), b0 = r.y + (r.h - band) / 2;
      const cy = b0 + i * (band / 3) + (band / 3 - ch) / 2;
      this.line(cx + d * 0.3, yy + 0.05, callX, cy + ch / 2, { color: pal.text, w: 0.75 });
      this.shape('ellipse', R(cx + d * 0.3 - 0.04, yy + 0.01, 0.08, 0.08), { fill: pal.text });
      this.text(R(callX, cy, callW, ch), [{ text: m[k].value, bold: true, size: fs.body + 3, color: pal.primary }, ...(m[k].note ? [{ text: m[k].note }] : [])], { size: fs.small, fill: pal.tint, align: 'center', valign: 'middle', min: 7 });
    }
  });
  return r;
};

// Funnel (MarkIIT hourglass / marketing funnel). stages [{label, text}]
P.funnel = function (r, stages, o = {}) {
  const pal = pc(this), fs = f(this);
  const n = stages.length, fw = o.funnelW || r.w * 0.42, sh = (r.h - (n - 1) * 0.05) / n;
  stages.forEach((st, i) => {
    const w0 = fw * (1 - i * 0.55 / n), y = r.y + i * (sh + 0.05);
    const col = mix(pal.tint2, pal.primary, n > 1 ? 1 - i / (n - 1) : 1);
    this.shape('trapezoid', R(r.x + (fw - w0) / 2, y, w0, sh), { fill: col, flipV: true });
    this.text(R(r.x + (fw - w0) / 2, y, w0, sh), st.label, { size: fs.body, bold: true, color: require('./palettes').readableOn(col), align: 'center', valign: 'middle', margin: 0, caps: true });
    if (st.text) this.text(R(r.x + fw + 0.2, y, r.w - fw - 0.2, sh), st.text, { size: o.size || fs.small, valign: 'middle', min: 7 });
  });
  return r;
};

// Persona card. p: {name, meta:['Age 22', ...], photo, icon, quote, pains:[...], needs:[...]}
P.persona = function (r, p, o = {}) {
  const pal = pc(this), fs = f(this);
  this.rect(r, { fill: o.fill || 'FFFFFF', line: pal.line });
  const d = Math.min(1.0, r.h * 0.4, r.w * 0.35);
  if (p.photo) this.image(R(r.x + 0.1, r.y + 0.1, d, d), p.photo, { fit: 'cover', circle: true });
  else this.icon(p.icon || 'sr:user', R(r.x + 0.1, r.y + 0.1, d, d), { circle: pal.tint, color: pal.primary, pad: 0.2 });
  this.text(R(r.x + d + 0.2, r.y + 0.08, r.w - d - 0.3, d), [{ text: p.name, bold: true, color: pal.primary }, ...(p.meta || []).map(t => ({ text: t }))], { size: fs.small, valign: 'middle', min: 7 });
  let y = r.y + d + 0.18;
  if (p.quote) { this.text(R(r.x + 0.1, y, r.w - 0.2, 0.45), `“${p.quote}”`, { size: fs.caption + 0.5, italic: true, color: pal.text, min: 7 }); y += 0.48; }
  const secs = [['PAIN POINTS', p.pains], ['NEEDS', p.needs]].filter(x => x[1] && x[1].length);
  if (secs.length) {
    const cs = cols(R(r.x + 0.1, y, r.w - 0.2, r.y + r.h - y - 0.08), secs.length, 0.1);
    secs.forEach(([t, items], i) => {
      this.label(R(cs[i].x, cs[i].y, cs[i].w, 0.2), t, { size: fs.caption, valign: 'top' });
      this.bullets(R(cs[i].x, cs[i].y + 0.2, cs[i].w, cs[i].h - 0.2), items, { size: fs.caption, paraSpaceAfter: 1 });
    });
  }
  return r;
};

// Issue tree: root -> branches -> items. t: {root, branches:[{title, items:[...]}]}
P.issueTree = function (r, t, o = {}) {
  const pal = pc(this), fs = f(this);
  const [c0, c1, c2] = cols(r, o.colW || [0.8, 1, 1.7], 0.3);
  const nb = t.branches.length;
  const rh = Math.min(1.1, c0.h * 0.5);
  this.text(R(c0.x, c0.y + (c0.h - rh) / 2, c0.w, rh), t.root, { size: fs.body, bold: true, color: pal.onPrimary, fill: pal.primary, align: 'center', valign: 'middle', min: 8 });
  const rs = rows(R(c1.x, c1.y, c1.w + c2.w + 0.3, c1.h), nb, 0.1);
  const midX = c0.x + c0.w + 0.15;
  this.line(c0.x + c0.w, c0.y + c0.h / 2, midX, c0.y + c0.h / 2, { color: pal.primary, w: 1.25 });
  this.line(midX, rs[0].y + rs[0].h / 2, midX, rs[nb - 1].y + rs[nb - 1].h / 2, { color: pal.primary, w: 1.25 });
  t.branches.forEach((b, i) => {
    const rr = rs[i], my = rr.y + rr.h / 2;
    this.line(midX, my, c1.x, my, { color: pal.primary, w: 1.25, arrow: true });
    this.text(R(c1.x, rr.y, c1.w, rr.h), b.title, { size: fs.small, bold: true, color: pal.primary, fill: pal.tint, align: 'center', valign: 'middle', min: 7 });
    this.line(c1.x + c1.w, my, c2.x, my, { color: pal.line, w: 1 });
    this.box(R(c2.x, rr.y, c2.w, rr.h), b.items, { bullet: true, size: fs.caption + 0.5, paraSpaceAfter: 1, valign: 'middle' });
  });
  return r;
};

// ---------------------------------------------------------------- charts & media
// c: {type:'bar'|'column'|'stacked'|'line'|'pie'|'doughnut'|'area', labels, series:[{name, values}], title, showValues, legend, format, colors}
P.chart = function (r, c, o = {}) {
  const pal = pc(this), fs = f(this), face = this.ctx.font.face;
  const typeMap = { bar: 'bar', column: 'bar', stacked: 'bar', line: 'line', pie: 'pie', doughnut: 'doughnut', area: 'area' };
  const type = typeMap[c.type || 'column'];
  const data = c.series.map(sr => ({ name: sr.name, labels: c.labels, values: sr.values }));
  const multi = c.series.length > 1;
  const round = type === 'pie' || type === 'doughnut';
  const colors = c.colors || (round ? [pal.primary, pal.accent, pal.mid, pal.tint2, pal.dark, pal.light, pal.grey] : pal.series);
  const opts = {
    x: r.x, y: r.y, w: r.w, h: r.h, chartColors: colors,
    showTitle: !!c.title, title: c.title, titleFontSize: fs.small, titleColor: pal.text, titleFontFace: face,
    showLegend: c.legend != null ? c.legend : (multi || round), legendPos: c.legendPos || 'b', legendFontSize: fs.caption, legendFontFace: face, legendColor: pal.text,
    catAxisLabelFontSize: fs.caption, valAxisLabelFontSize: fs.caption, catAxisLabelColor: pal.grey, valAxisLabelColor: pal.grey,
    catAxisLabelFontFace: face, valAxisLabelFontFace: face,
    valGridLine: { color: 'E6E6E6', size: 0.5 }, catGridLine: { style: 'none' }, valAxisHidden: !!c.hideAxis,
    showValue: c.showValues !== false, dataLabelFontSize: fs.caption, dataLabelFontFace: face, dataLabelColor: pal.text,
  };
  if (c.format) opts.dataLabelFormatCode = c.format;
  if (c.valFormat) opts.valAxisLabelFormatCode = c.valFormat;
  if (type === 'bar') {
    opts.barDir = c.type === 'bar' ? 'bar' : 'col';
    opts.barGrouping = c.type === 'stacked' ? 'stacked' : 'clustered';
    opts.barGapWidthPct = 60;
    opts.dataLabelPosition = c.type === 'stacked' ? 'ctr' : 'outEnd';
    if (c.type === 'stacked') opts.dataLabelColor = 'FFFFFF';
  }
  if (type === 'line') { opts.lineSize = 2; opts.lineDataSymbol = 'circle'; opts.lineDataSymbolSize = 6; opts.dataLabelPosition = 't'; }
  if (round) { opts.showPercent = c.showPercent !== false; opts.showValue = !!c.showValues && c.showPercent === false; opts.dataLabelColor = 'FFFFFF'; opts.holeSize = 55; opts.dataLabelPosition = round && type === 'pie' ? 'bestFit' : undefined; }
  this.slide.addChart(type, data, opts);
  return r;
};

// SDG tiles (official colors; text-only tiles, no UN artwork)
// ---------------------------------------------------------------- decision diagrams
// status -> colour + symbol, shared by testSteps and tierTable
function verdictOf(pal, k) {
  const m = { fail: [pal.bad, '✕', 'FAILS'], caution: [pal.warn, '!', 'CONTESTED'], pass: [pal.good, '✓', 'PASSES'] };
  const v = m[{ stop: 'fail', go: 'pass' }[k] || k] || m.caution;
  return { color: v[0], mark: v[1], word: v[2], tint: mix(v[0], 'FFFFFF', 0.86) };
}
function mark(s, r, v, onColor) {
  s.shape('ellipse', r, { fill: onColor ? null : v.color, line: onColor ? 'FFFFFF' : v.color, lineW: 1.75 });
  s.text(r, v.mark, { size: r.h * 40, bold: true, color: onColor && v.mark === '!' ? '1F1F1F' : 'FFFFFF', align: 'center', valign: 'middle', margin: 0, fit: false });
}
function arrowRight(s, x, cy, w, color) { s.shape('chevron', R(x, cy - 0.11, w, 0.22), { fill: color }); }
function arrowDown(s, cx, y, h, color) { s.shape('chevron', R(cx - h / 2, y + (h - 0.2) / 2, h, 0.2), { fill: color, rotate: 90 }); }

// Sequential gating test: entry box -> gate cards (alternating light/dark, ID badge on top) -> pass mark,
// with a "NO" drop from every gate to a red end box.
// o: {entry: 'Application', gates: [{id:'A1', text}], failLabel: 'Application ends', noLabel: 'NO', pass: 'Passes all 4', size}
P.gateTest = function (r, o) {
  const pal = pc(this), v = verdictOf(pal, 'fail'), gates = o.gates, size = o.size || 9.5;
  const aw = 0.24, ew = o.entry ? Math.min(1.25, r.w * 0.15) : 0, pw = o.pass ? Math.min(1.1, r.w * 0.14) : 0;
  const x0 = r.x + (ew ? ew + aw : 0), x1 = r.x + r.w - (pw ? pw + aw : 0);
  const gw = (x1 - x0 - aw * (gates.length - 1)) / gates.length;
  const bd = 0.36, dropH = 0.28, endH = Math.min(0.5, r.h * 0.2);
  const top = r.y + bd / 2, ch = r.h - bd / 2 - dropH - endH, cy = top + ch / 2;
  if (o.entry) {
    const eh = Math.min(1.0, ch * 0.7);
    this.text(R(r.x, cy - eh / 2, ew, eh), o.entry, { size, bold: true, caps: true, color: 'FFFFFF', fill: pal.primary, radius: 0.08, align: 'center', valign: 'middle', margin: 3 });
    arrowRight(this, r.x + ew + 0.03, cy, aw - 0.06, pal.primary);
  }
  gates.forEach((g, i) => {
    const x = x0 + i * (gw + aw), dark = i % 2 === 1;
    this.rect(R(x, top, gw, ch), { fill: dark ? pal.primary : pal.tint, line: pal.primary, lineW: 1, radius: 0.08 });
    this.text(R(x + 0.04, top + bd / 2, gw - 0.08, ch - bd / 2 - 0.04), g.text, { size, color: dark ? 'FFFFFF' : pal.text, align: 'center', valign: 'middle', margin: 2 });
    const b = R(x + (gw - bd) / 2, r.y, bd, bd);
    this.shape('ellipse', b, { fill: dark ? pal.tint : pal.primary, line: pal.primary, lineW: 1 });
    this.text(b, g.id || String(i + 1), { size: 9.5, bold: true, color: dark ? pal.primary : 'FFFFFF', align: 'center', valign: 'middle', margin: 0, fit: false });
    arrowDown(this, x + gw * 0.5, top + ch, dropH, pal.primary);
    this.text(R(x, top + ch, gw * 0.5 - 0.14, dropH), o.noLabel || 'NO', { size: 8.5, bold: true, align: 'right', valign: 'middle', margin: 0 });
    this.text(R(x, top + ch + dropH, gw, endH), g.fail || o.failLabel || 'Application ends', { size: 9, bold: true, caps: true, fill: v.tint, line: v.color, radius: 0.08, align: 'center', valign: 'middle', margin: 2 });
    if (i < gates.length - 1) arrowRight(this, x + gw + 0.03, cy, aw - 0.06, pal.primary);
  });
  if (o.pass) {
    arrowRight(this, x1 + 0.03, cy, aw - 0.06, pal.primary);
    const px = x1 + aw;
    mark(this, R(px + (pw - 0.46) / 2, cy - 0.56, 0.46, 0.46), verdictOf(pal, 'pass'));
    this.text(R(px, cy - 0.04, pw, Math.min(0.8, ch / 2)), o.pass, { size: 9, bold: true, caps: true, align: 'center', valign: 'top', margin: 0 });
  }
  return r;
};

// Condition chain: equal cards with an ID badge, joined by arrows (conditions that all apply).
// items: [{id:'B1', title, text}]
P.conditionChain = function (r, items, o = {}) {
  const pal = pc(this), aw = 0.22, bd = 0.34, size = o.size || 9;
  const cw = (r.w - aw * (items.length - 1)) / items.length;
  items.forEach((it, i) => {
    const x = r.x + i * (cw + aw), box = R(x, r.y + bd / 2, cw, r.h - bd / 2);
    this.rect(box, { fill: pal.tint, line: pal.primary, lineW: 1, radius: 0.08 });
    this.text(R(x + 0.03, box.y + bd / 2, cw - 0.06, box.h - bd / 2 - 0.03), [{ text: it.title, bold: true }, { text: it.text || '' }], { size, align: 'center', valign: 'middle', margin: 2 });
    const b = R(x + (cw - bd) / 2, r.y, bd, bd);
    this.shape('ellipse', b, { fill: pal.primary });
    this.text(b, it.id || String(i + 1), { size: 9, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0, fit: false });
    if (i < items.length - 1) arrowRight(this, x + cw + 0.03, box.y + box.h / 2, aw - 0.06, pal.primary);
  });
  return r;
};

// N-step test: one row per limb with a coloured verdict tab, and an optional "failure is decisive" arrow.
// o: {steps: [{title, status:'fail'|'caution'|'pass', label, text}], verdict: 'Failure at any limb is decisive', size}
P.testSteps = function (r, o) {
  const pal = pc(this), size = o.size || 10, vw = o.verdict ? Math.min(0.95, r.w * 0.16) : 0;
  const body = R(r.x, r.y, r.w - (vw ? vw + 0.14 : 0), r.h);
  const rs = rows(body, o.steps.length, 0.09);
  o.steps.forEach((st, i) => {
    const c = rs[i], v = verdictOf(pal, st.status), tw = Math.min(0.62, c.h * 0.95);
    this.rect(c, { fill: v.tint, line: pal.primary, lineW: 1 });
    this.rect(R(c.x, c.y, tw, c.h), { fill: v.color });
    const d = Math.min(0.38, c.h * 0.62);
    mark(this, R(c.x + (tw - d) / 2, c.y + (c.h - d) / 2, d, d), v, true);
    this.text(R(c.x + tw + 0.08, c.y, c.w - tw - 0.12, c.h), [{ text: st.title, bold: true, color: pal.primary, caps: true }, { text: `**${st.label || v.word}:** ${st.text}` }], { size, valign: 'middle', margin: 2 });
  });
  if (o.verdict) {
    const x = r.x + r.w - vw;
    this.shape('downArrow', R(x, r.y, vw, r.h), { fill: pal.primary });
    const len = r.h * 0.72, th = vw * 0.56;
    this.text(R(x + vw / 2 - len / 2, r.y + r.h * 0.38 - th / 2, len, th), o.verdict, { size: 10, bold: true, caps: true, color: 'FFFFFF', align: 'center', valign: 'middle', rotate: 270, margin: 0, fit: false });
  }
  return r;
};

// Tiered application table: coloured tier column, description with icon examples, coloured treatment column.
// o: {header: [a,b,c], colW: [1.05,2.3,1.65], tiers: [{name:'Tier 1', action:'Authorise', status:'pass'|'caution'|'fail',
//     description, examples: [{icon, label}], treatment: ['**Headline**', 'detail', ...]}], size}
P.tierTable = function (r, o) {
  const pal = pc(this), size = o.size || 9.5, hh = 0.34;
  const [head, body] = take(r, hh, 0);
  const cw = o.colW || [1.05, 2.3, 1.65];
  cols(head, cw, 0).forEach((c, j) => this.text(c, (o.header || ['Tier', 'Description and examples', 'Treatment'])[j], { size: 10, bold: true, caps: true, color: pal.primary, fill: pal.tint, line: pal.primary, align: 'center', valign: 'middle', margin: 2 }));
  rows(body, o.tiers.length, 0).forEach((row, i) => {
    const t = o.tiers[i], v = verdictOf(pal, t.status), [a, b, c] = cols(row, cw, 0);
    [[a, v.tint], [b, 'FFFFFF'], [c, v.tint]].forEach(([cell, fill]) => this.rect(cell, { fill, line: pal.primary, lineW: 0.75 }));
    const d = Math.min(0.4, row.h * 0.3);
    this.text(R(a.x, a.y + 0.02, a.w, a.h - d - 0.14), [{ text: t.name, bold: true, caps: true }, { text: t.action || '', bold: true, caps: true }], { size, align: 'center', valign: 'middle', margin: 2 });
    mark(this, R(a.x + (a.w - d) / 2, a.y + a.h - d - 0.08, d, d), v);
    const ex = t.examples || [], eh = ex.length ? Math.min(0.62, b.h * 0.52) : 0;
    this.text(R(b.x + 0.04, b.y + 0.02, b.w - 0.08, b.h - eh - 0.06), t.description, { size, align: 'center', valign: 'middle', margin: 2 });
    if (ex.length) cols(R(b.x + 0.08, b.y + b.h - eh - 0.04, b.w - 0.16, eh), ex.length, 0.06).forEach((e, k) => {
      const ih = e.h - 0.22;
      this.icon(ex[k].icon, R(e.x, e.y, e.w, ih));
      this.text(R(e.x, e.y + ih, e.w, 0.22), ex[k].label, { size: 8.5, align: 'center', valign: 'middle', margin: 0 });
    });
    this.text(inset(c, 0.05, 0.03), t.treatment, { size: size - 0.5, align: 'center', valign: 'middle', margin: 2, paraSpaceAfter: 3 });
  });
  return r;
};

// ---------------------------------------------------------------- process strips
const FLOW = ['2F6FDE', '0F9D8A', 'E8710A', 'D6455D', '7B4FC9', '2E9E44'];
// Compact chevron process: coloured arrow headers over tinted boxes. Best way to fill a full-width band (about 1-1.3in).
// items: [{title, text, icon}] ; o: {hh, titleSize, size, stack: icon above text, colors: [hex]}
P.strip = function (r, items, o = {}) {
  const pal = pc(this), hues = o.colors || FLOW;
  cols(r, items.length, 0.05).forEach((c, i) => {
    const it = items[i];
    const [h, b] = take(c, o.hh || 0.28, 0.03);
    this.shape(i ? 'chevron' : 'homePlate', h, { fill: hues[i % hues.length] });
    this.text(h, it.title, { size: o.titleSize || 9.5, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0 });
    this.rect(b, { fill: pal.tint });
    let body = b;
    if (it.icon && o.stack) { this.icon(it.icon, R(b.x + (b.w - 0.36) / 2, b.y + 0.07, 0.36, 0.36)); body = R(b.x, b.y + 0.45, b.w, b.h - 0.46); }
    else if (it.icon) { this.icon(it.icon, R(b.x + 0.05, b.y + (b.h - 0.32) / 2, 0.32, 0.32)); body = R(b.x + 0.39, b.y, b.w - 0.39, b.h); }
    this.text(body, it.text || '', { size: o.size || 9, align: it.icon && !o.stack ? 'left' : 'center', valign: 'middle', margin: 3 });
  });
  return r;
};

// Row of headline numbers as icon cards: [{icon, value, label}]
P.statRow = function (r, items, o = {}) {
  cols(r, items.length, 0.12).forEach((c, i) => this.statCard(c, items[i], { valueSize: 18, labelSize: 9, ...o }));
  return r;
};

const SDG = { 1: ['No Poverty', 'E5243B'], 2: ['Zero Hunger', 'DDA63A'], 3: ['Good Health & Well-being', '4C9F38'], 4: ['Quality Education', 'C5192D'], 5: ['Gender Equality', 'FF3A21'], 6: ['Clean Water & Sanitation', '26BDE2'], 7: ['Affordable & Clean Energy', 'FCC30B'], 8: ['Decent Work & Economic Growth', 'A21942'], 9: ['Industry, Innovation & Infrastructure', 'FD6925'], 10: ['Reduced Inequalities', 'DD1367'], 11: ['Sustainable Cities & Communities', 'FD9D24'], 12: ['Responsible Consumption & Production', 'BF8B2E'], 13: ['Climate Action', '3F7E44'], 14: ['Life Below Water', '0A97D9'], 15: ['Life on Land', '56C02B'], 16: ['Peace, Justice & Strong Institutions', '00689D'], 17: ['Partnerships for the Goals', '19486A'] };
P.sdgTiles = function (r, nums, o = {}) {
  const fs = f(this);
  const n = nums.length, nc = o.cols || Math.min(n, 6), nr = Math.ceil(n / nc);
  const side = Math.min((r.w - (nc - 1) * 0.12) / nc, (r.h - (nr - 1) * 0.12) / nr);
  nums.forEach((k, i) => {
    const [name, col] = SDG[k]; const x = r.x + (i % nc) * (side + 0.12), y = r.y + Math.floor(i / nc) * (side + 0.12);
    this.rect(R(x, y, side, side), { fill: col });
    this.text(R(x + 0.06, y + 0.04, side - 0.12, side * 0.36), String(k), { size: Math.max(12, side * 24), bold: true, color: 'FFFFFF', margin: 0, valign: 'top', fit: false });
    this.text(R(x + 0.06, y + side * 0.42, side - 0.12, side * 0.55), name.toUpperCase(), { size: Math.max(7, Math.min(fs.small, side * 10)), bold: true, color: 'FFFFFF', margin: 0, valign: 'top', min: 6.5 });
  });
  return r;
};

// Hyperlinked references list. items [{text, url}] or strings (URLs)
P.links = function (r, items, o = {}) {
  const pal = pc(this), fs = f(this);
  const runs = [];
  items.forEach((it, i) => {
    const t = typeof it === 'string' ? { text: it, url: it } : it;
    runs.push({ text: t.text, options: { hyperlink: t.url ? { url: t.url } : undefined, color: pal.primary, bullet: true, breakLine: i < items.length - 1, fontSize: o.size || fs.caption } });
  });
  this.slide.addText(runs, { x: r.x, y: r.y, w: r.w, h: r.h, fontFace: this.ctx.font.face, fontSize: o.size || fs.caption, valign: 'top', margin: [4, 4, 2, 2], line: o.border === false ? undefined : { color: pal.line, width: 0.75 }, isTextBox: true, paraSpaceAfter: 2 });
  return r;
};

module.exports = { SDG };
