// Slide "chrome" (header, runner/footer, title + thank-you slides) for each template.
// Templates are modeled on the winning decks in the examples folder:
//   classic    - Case 180 (Dalberg) / MarkOn: tinted title box + accent edge, thin rule, tabbed runner
//   policy     - Macromania / Conquonomics: CAPS title + full rule, runner with page-number box
//   blueprint  - BeCon (Carbon Zero) / Jesters: accent bar + title + subtitle, centered runner
//   spotlight  - Pain & Company (dot.) / MarkOn RUSH: two-tone top strip, title + subtitle, boxed runner
//   chevron    - MarkIIT (Refurbin): CAPS title + key-message banner, chevron runner
const W = 13.333, H = 7.5;
const M = 0.25; // side margin

const TEMPLATES = {
  classic: { label: 'Classic Consulting (Case 180 / Dalberg)', titleStyle: 'photoBox', pageNumbers: false },
  policy: { label: 'Policy Navy (Macromania / Conquonomics)', titleStyle: 'splitBand', pageNumbers: true },
  blueprint: { label: 'Startup Blueprint (BeCon / Carbon Zero)', titleStyle: 'halfImage', pageNumbers: true },
  spotlight: { label: 'Market Spotlight (Pain & Company / dot.)', titleStyle: 'photoBox', pageNumbers: true },
  chevron: { label: 'Chevron Flow (MarkIIT / Refurbin)', titleStyle: 'cardOnImage', pageNumbers: false },
};

// Body styling per template, taken from each source deck. Colour values are palette keys
// (primary, mid, tint, tint2, accent, onPrimary, onAccent, line, text), 'white', a hex, or null.
//   bar:   section header of a block  {fill, text, caps, align, size, hAdd, frame: null|'dash'|'solid'|'card', frameColor, cardFill, radius, rule}
//   sub:   sub-header inside a block  {fill, text, caps, align, radius, rule}
//   box/panel: default border + fill  {line, fill, dash, lineW, radius}
//   table: {headerFill, headerText, border}
//   listCircle / tileCircle: default icon treatment in iconList / iconTiles ('primary'|'mid'|'tint'|'ring'|false)
const SKINS = {
  // Case 180 / Dalberg: maroon bars, centred caps, white number badge; pale sub-strips; thin grey boxes; icons in pale circles
  classic: {
    bar: { fill: 'primary', text: 'onPrimary', caps: true, align: 'center' },
    sub: { fill: 'tint2', text: 'primary', caps: true, align: 'center' },
    box: { line: 'line', fill: null }, panel: { fill: 'tint', line: null },
    table: { headerFill: 'primary', headerText: 'onPrimary', border: 'line' },
    listCircle: 'tint', tileCircle: 'ring',
  },
  // Macromania / Conquonomics: big navy bars, light-blue sub-strips and table headers, navy-outlined boxes, plain icons
  policy: {
    bar: { fill: 'primary', text: 'onPrimary', caps: true, align: 'center', size: 1.5, hAdd: 0.04 },
    sub: { fill: 'tint2', text: 'primary', caps: true, align: 'center' },
    box: { line: 'primary', fill: null, lineW: 1 }, panel: { fill: 'white', line: 'primary', lineW: 1 },
    table: { headerFill: 'tint2', headerText: 'primary', border: 'primary' },
    listCircle: false, tileCircle: false,
  },
  // BeCon / Carbon Zero: no bars - each block is a grey-blue card with a bold sentence-case heading; white boxes inside
  blueprint: {
    bar: { fill: null, text: 'primary', caps: false, align: 'left', size: 2, frame: 'card', cardFill: 'tint', pad: 0.12 },
    sub: { fill: null, text: 'primary', caps: false, align: 'left', size: 1 },
    box: { line: null, fill: 'white' }, panel: { fill: 'white', line: null },
    table: { headerFill: 'primary', headerText: 'onPrimary', border: 'tint2' },
    listCircle: false, tileCircle: 'tint',
  },
  // dot. / Pain & Co, MarkOn: navy bars, ACCENT (yellow) sub-strips, navy-outlined boxes, plain icons
  spotlight: {
    bar: { fill: 'primary', text: 'onPrimary', caps: true, align: 'center' },
    sub: { fill: 'accent', text: 'onAccent', caps: true, align: 'center' },
    box: { line: 'primary', fill: null }, panel: { fill: 'white', line: 'primary' },
    table: { headerFill: 'primary', headerText: 'onPrimary', border: 'primary' },
    listCircle: false, tileCircle: false,
  },
  // MarkIIT / Refurbin: each block framed by a dashed mid-colour border with a mid (cyan) bar; dashed boxes; dark rounded sub-strips
  chevron: {
    bar: { fill: 'mid', text: 'white', caps: true, align: 'center', size: 1, frame: 'dash', frameColor: 'mid' },
    sub: { fill: 'primary', text: 'onPrimary', caps: true, align: 'center', radius: 0.08 },
    box: { line: 'mid', fill: null, dash: true }, panel: { fill: 'white', line: 'mid', dash: true },
    table: { headerFill: 'mid', headerText: 'white', border: 'mid' },
    listCircle: 'mid', tileCircle: 'mid',
  },
};

function none() { return { type: 'none' }; }

// ---------------------------------------------------------------------------
// Headers. Each returns the y where content may start.
function logo(s, path, h = 0.66) {
  if (!path) return;
  s.image({ x: W - M - 1.9, y: 0.1, w: 1.9, h }, path, { fit: 'contain', align: 'right' });
}

const HEADERS = {
  classic(s, { title, subtitle, logo: lg }) {
    const { pal, fs, font } = s.ctx;
    const T = String(title).toUpperCase();
    const tw = Math.min(8.6, Math.max(3.2, s.measureW(T, fs.title, true) + 0.45));
    const lines = s.measureW(T, fs.title, true) + 0.45 > 8.6 ? 2 : 1;
    const bh = lines === 2 ? 0.84 : 0.6;
    s.rect({ x: 0.14, y: 0.12, w: tw, h: bh }, { fill: pal.tint });
    s.rect({ x: 0.14, y: 0.12, w: 0.06, h: bh }, { fill: pal.primary });
    s.text({ x: 0.28, y: 0.12, w: tw - 0.16, h: bh }, T, { size: fs.title, bold: true, color: pal.primary, valign: 'middle', font: font.head, fit: false, margin: 0 });
    const ruleY = 0.12 + bh - 0.04;
    s.line(0.14 + tw + 0.08, ruleY, W - M, ruleY, { color: pal.primary, w: 0.75 });
    if (subtitle) s.text({ x: 0.14 + tw + 0.15, y: 0.14, w: W - M - 2.05 - (0.14 + tw + 0.15), h: ruleY - 0.18 }, subtitle, { size: fs.small, color: s.ctx.pal.grey, italic: true, valign: 'bottom', fit: true, min: 8 });
    logo(s, lg);
    return ruleY + 0.14;
  },
  policy(s, { title, subtitle, logo: lg }) {
    // Macromania: CAPS title, then the theme line as a full-width navy banner in white caps
    const { pal, fs, font } = s.ctx;
    s.text({ x: M, y: 0.1, w: W - 2 * M - 2.0, h: 0.5 }, String(title).toUpperCase(), { size: fs.title, bold: true, color: pal.dark, valign: 'middle', font: font.head, fit: true, min: fs.title - 4, margin: 0 });
    logo(s, lg, 0.5);
    if (subtitle) {
      s.text({ x: M, y: 0.68, w: W - 2 * M, h: 0.34 }, String(subtitle).toUpperCase(), { size: fs.bar + 1.5, bold: true, color: pal.onPrimary, fill: pal.primary, align: 'center', valign: 'middle', fit: true, min: 9 });
      return 1.12;
    }
    s.line(M, 0.66, W - M, 0.66, { color: pal.dark, w: 1.25 });
    return 0.8;
  },
  blueprint(s, { title, subtitle, logo: lg }) {
    const { pal, fs, font } = s.ctx;
    const hh = subtitle ? 0.68 : 0.46;
    s.rect({ x: M, y: 0.14, w: 0.05, h: hh }, { fill: pal.primary });
    s.text({ x: M + 0.14, y: 0.1, w: W - 2 * M - 2.2, h: 0.44 }, title, { size: fs.title, bold: true, color: pal.primary, valign: 'middle', font: font.head, fit: true, min: fs.title - 4, margin: 0 });
    if (subtitle) s.text({ x: M + 0.14, y: 0.52, w: W - 2 * M - 2.2, h: 0.3 }, subtitle, { size: fs.subtitle - 1, color: pal.grey, valign: 'top', fit: true, min: 9, margin: 0 });
    const y = 0.14 + hh + 0.1;
    s.line(0, y, W, y, { color: pal.primary, w: 1 });
    logo(s, lg);
    return y + 0.12;
  },
  spotlight(s, { title, subtitle, logo: lg }) {
    const { pal, fs, font } = s.ctx;
    s.rect({ x: 0, y: 0, w: W * 0.8, h: 0.09 }, { fill: pal.primary });
    s.rect({ x: W * 0.8, y: 0, w: W * 0.2, h: 0.09 }, { fill: pal.accent });
    s.text({ x: M, y: 0.14, w: W - 2 * M - 2.0, h: 0.44 }, title, { size: fs.title, bold: true, color: pal.text, valign: 'middle', font: font.head, fit: true, min: fs.title - 4, margin: 0 });
    let y = 0.62;
    if (subtitle) { s.text({ x: M, y: 0.56, w: W - 2 * M - 2.0, h: 0.32 }, subtitle, { size: fs.subtitle, color: pal.grey, valign: 'top', fit: true, min: 9, margin: 0 }); y = 0.9; }
    logo(s, lg);
    return y + 0.08;
  },
  chevron(s, { title, subtitle, logo: lg }) {
    const { pal, fs, font } = s.ctx;
    s.text({ x: M, y: 0.1, w: W - 2 * M - 2.1, h: 0.5 }, String(title).toUpperCase(), { size: fs.title, bold: true, color: pal.text, valign: 'middle', font: font.head, fit: true, min: fs.title - 4, margin: 0 });
    logo(s, lg, 0.5);
    if (subtitle) {
      // MarkIIT / Refurbin: full-bleed banner in the mid (cyan) colour
      s.text({ x: 0, y: 0.66, w: W, h: 0.32 }, String(subtitle).toUpperCase(), { size: fs.bar, bold: true, color: 'FFFFFF', fill: pal.mid, align: 'center', valign: 'middle', fit: true, min: 9 });
      return 1.08;
    }
    s.line(0, 0.7, W, 0.7, { color: pal.primary, w: 2 });
    return 0.82;
  },
};

// ---------------------------------------------------------------------------
// Footers / runners. `sections` = array of names, `active` = name or index.
const FY = 7.12, FH = 0.3;

function activeIndex(sections, active) {
  if (typeof active === 'number') return active;
  return sections.findIndex(x => x.toLowerCase() === String(active || '').toLowerCase());
}

const FOOTERS = {
  classic(s, { sections, active, num, pageNumbers }) {
    const { pal, fs } = s.ctx;
    s.line(0, FY - 0.03, W, FY - 0.03, { color: pal.line, w: 0.75 });
    const n = sections.length; if (!n) return;
    const x0 = 0.15, x1 = W - (pageNumbers ? 0.6 : 0.15), cw = (x1 - x0) / n;
    const ai = activeIndex(sections, active);
    sections.forEach((name, i) => {
      const x = x0 + i * cw;
      if (i > 0) s.line(x, FY + 0.02, x, FY + FH - 0.02, { color: pal.line, w: 0.75 });
      const on = i === ai;
      if (on) s.rect({ x: x + 0.12, y: FY + FH / 2 - 0.055, w: 0.11, h: 0.11 }, { fill: pal.primary });
      s.text({ x: x + (on ? 0.26 : 0.05), y: FY, w: cw - (on ? 0.3 : 0.1), h: FH }, String(name).toUpperCase(), { size: fs.footer, bold: on, color: on ? pal.text : pal.light, align: on ? 'left' : 'center', valign: 'middle', fit: true, min: 7, margin: 0 });
    });
    if (pageNumbers && num) s.text({ x: W - 0.55, y: FY, w: 0.45, h: FH }, String(num), { size: fs.footer, bold: true, color: pal.primary, align: 'center', valign: 'middle', margin: 0 });
  },
  policy(s, { sections, active, num, pageNumbers }) {
    const { pal, fs } = s.ctx;
    s.line(0, FY - 0.03, W, FY - 0.03, { color: pal.dark, w: 1.25 });
    const n = sections.length;
    const x0 = 0.15, x1 = W - 0.65, cw = n ? (x1 - x0) / n : 0;
    const ai = activeIndex(sections, active);
    sections.forEach((name, i) => {
      const on = i === ai;
      s.text({ x: x0 + i * cw, y: FY, w: cw, h: FH }, String(name).toUpperCase(), { size: fs.footer + 0.5, bold: on, color: on ? pal.text : pal.light, align: 'center', valign: 'middle', fit: true, min: 7, margin: 0 });
    });
    if (pageNumbers && num) s.text({ x: W - 0.55, y: FY - 0.01, w: 0.45, h: FH + 0.04 }, String(num), { size: fs.footer + 1, bold: true, color: pal.onPrimary, fill: pal.primary, align: 'center', valign: 'middle', margin: 0 });
  },
  blueprint(s, { sections, active, num, pageNumbers }) {
    const { pal, fs } = s.ctx;
    s.line(0, FY - 0.03, W, FY - 0.03, { color: pal.primary, w: 0.75 });
    const n = sections.length;
    const x0 = 0.4, x1 = W - 0.6, cw = n ? (x1 - x0) / n : 0;
    const ai = activeIndex(sections, active);
    sections.forEach((name, i) => {
      const on = i === ai;
      s.text({ x: x0 + i * cw, y: FY, w: cw, h: FH }, name, { size: fs.footer + 0.5, bold: on, color: on ? pal.primary : pal.grey, align: 'center', valign: 'middle', fit: true, min: 7, margin: 0 });
      if (on) { const tw = Math.min(cw - 0.2, s.measureW(name, fs.footer + 0.5, true) + 0.1); s.rect({ x: x0 + i * cw + (cw - tw) / 2, y: FY + FH - 0.03, w: tw, h: 0.03 }, { fill: pal.primary }); }
    });
    if (pageNumbers && num) s.text({ x: W - 0.5, y: FY, w: 0.4, h: FH }, String(num), { size: fs.footer, color: pal.grey, align: 'right', valign: 'middle', margin: 0 });
  },
  spotlight(s, { sections, active, num, pageNumbers }) {
    const { pal, fs } = s.ctx;
    const n = sections.length;
    const x0 = 0.1, x1 = W - (pageNumbers ? 0.55 : 0.1), cw = n ? (x1 - x0) / n : 0;
    s.line(0, FY - 0.03, W, FY - 0.03, { color: pal.line, w: 0.75 });
    const ai = activeIndex(sections, active);
    sections.forEach((name, i) => {
      const on = i === ai, x = x0 + i * cw;
      if (on) s.rect({ x, y: FY - 0.02, w: cw, h: FH + 0.04 }, { fill: pal.white, line: pal.primary, lineW: 1 });
      else if (i > 0 && i !== ai + 1) s.line(x, FY + 0.03, x, FY + FH - 0.03, { color: pal.line, w: 0.75 });
      s.text({ x, y: FY, w: cw, h: FH }, String(name).toUpperCase(), { size: fs.footer, bold: on, color: on ? pal.text : pal.grey, align: 'center', valign: 'middle', fit: true, min: 7, margin: 0 });
    });
    if (pageNumbers && num) s.text({ x: W - 0.5, y: FY - 0.02, w: 0.42, h: FH + 0.04 }, String(num), { size: fs.footer + 1, bold: true, color: pal.text, line: pal.primary, lineW: 1, align: 'center', valign: 'middle', margin: 0 });
  },
  chevron(s, { sections, active, num, pageNumbers }) {
    const { pal, fs } = s.ctx;
    const n = sections.length; if (!n) return;
    const x0 = 0.05, x1 = W - (pageNumbers ? 0.5 : 0.05), cw = (x1 - x0) / n;
    const ai = activeIndex(sections, active);
    sections.forEach((name, i) => {
      const on = i === ai;
      s.shape(i === 0 ? 'homePlate' : 'chevron', { x: x0 + i * cw, y: FY, w: cw - 0.02, h: FH }, { fill: on ? pal.primary : pal.mid });
      s.text({ x: x0 + i * cw + 0.14, y: FY, w: cw - 0.3, h: FH }, String(name).toUpperCase(), { size: fs.footer - 0.5, bold: on, color: 'FFFFFF', align: 'center', valign: 'middle', fit: true, min: 6.5, margin: 0 });
    });
    if (pageNumbers && num) s.text({ x: W - 0.45, y: FY, w: 0.4, h: FH }, String(num), { size: fs.footer, bold: true, color: pal.primary, align: 'center', valign: 'middle', margin: 0 });
  },
};

// ---------------------------------------------------------------------------
// Title / closing slides.
//   info: {event, subtitle, team, members:[{name, photo, detail}], logos:[paths], background, tagline, round}
function membersRow(s, r, members, { color, photoD = 1.25, nameSize = 13 }) {
  if (!members || !members.length) return;
  const hasPhotos = members.some(m => m.photo);
  const n = members.length, cw = r.w / n;
  members.forEach((m, i) => {
    const cx = r.x + i * cw + cw / 2;
    let y = r.y;
    if (hasPhotos) {
      if (m.photo) s.image({ x: cx - photoD / 2, y, w: photoD, h: photoD }, m.photo, { fit: 'cover', circle: true });
      else s.shape('ellipse', { x: cx - photoD / 2, y, w: photoD, h: photoD }, { fill: 'FFFFFF', transparency: 70 });
      y += photoD + 0.08;
    }
    s.text({ x: cx - cw / 2 + 0.05, y, w: cw - 0.1, h: 0.34 }, m.name, { size: nameSize, bold: true, color, align: 'center', valign: 'top', fit: true, min: 9, margin: 0 });
    if (m.detail) s.text({ x: cx - cw / 2 + 0.05, y: y + 0.3, w: cw - 0.1, h: 0.28 }, m.detail, { size: nameSize - 3, color, align: 'center', valign: 'top', fit: true, min: 8, margin: 0 });
  });
}

function logosRow(s, r, logos, align = 'center') {
  if (!logos || !logos.length) return;
  const gap = 0.25, n = logos.length, lw = Math.min(2.4, (r.w - gap * (n - 1)) / n);
  const total = n * lw + (n - 1) * gap;
  let x = align === 'left' ? r.x : r.x + (r.w - total) / 2;
  for (const lg of logos) { s.image({ x, y: r.y, w: lw, h: r.h }, lg, { fit: 'contain' }); x += lw + gap; }
}

const TITLES = {
  // Full-bleed photo + color overlay + white outline box (Case 180, MarkOn, dot.)
  photoBox(s, info, closing) {
    const { pal, font } = s.ctx;
    if (info.background) s.image({ x: 0, y: 0, w: W, h: H }, info.background, { fit: 'cover' });
    s.rect({ x: 0, y: 0, w: W, h: H }, { fill: pal.dark, transparency: info.background ? 28 : 0 });
    s.rect({ x: 0.9, y: 0.45, w: W - 1.8, h: H - 0.9 }, { line: 'FFFFFF', lineW: 1.5 });
    if (info.logos && info.logos.length) {
      s.rect({ x: 2.6, y: 0.75, w: W - 5.2, h: 1.25 }, { fill: 'FFFFFF' });
      logosRow(s, { x: 2.8, y: 0.85, w: W - 5.6, h: 1.05 }, info.logos);
    }
    if (closing) {
      s.text({ x: 1.2, y: 2.4, w: W - 2.4, h: 1.6 }, info.closingText || 'THANK YOU', { size: 60, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', font: font.head });
      if (info.team) s.text({ x: 1.2, y: 4.1, w: W - 2.4, h: 0.6 }, info.team, { size: 22, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
      return;
    }
    let y = info.logos && info.logos.length ? 2.2 : 1.2;
    if (info.event) { s.text({ x: 1.2, y, w: W - 2.4, h: 0.75 }, info.event, { size: 34, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', font: font.head, fit: true, min: 24 }); y += 0.75; }
    if (info.subtitle) { s.text({ x: 1.2, y, w: W - 2.4, h: 0.5 }, info.subtitle, { size: 20, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fit: true, min: 14 }); y += 0.5; }
    if (info.team) { s.text({ x: 1.2, y: y + 0.05, w: W - 2.4, h: 0.5 }, info.team, { size: 22, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fit: true, min: 16 }); y += 0.6; }
    membersRow(s, { x: 1.4, y: y + 0.15, w: W - 2.8 }, info.members, { color: 'FFFFFF', photoD: Math.min(1.3, H - 0.8 - (y + 0.15) - 0.45) });
  },
  // Left logo card + dark band with photo (Macromania, Conquonomics)
  splitBand(s, info, closing) {
    const { pal, font } = s.ctx;
    s.rect({ x: 0, y: 0, w: W, h: H }, { fill: 'FFFFFF' });
    s.rect({ x: 0, y: 0.32, w: 6.1, h: 0.08 }, { fill: pal.dark });
    s.rect({ x: 4.9, y: H - 0.4, w: 8.4, h: 0.08 }, { fill: pal.dark });
    s.rect({ x: 0, y: 1.2, w: W, h: 4.9 }, { fill: pal.primary });
    if (info.background) s.image({ x: 0, y: 1.2, w: W, h: 4.9 }, info.background, { fit: 'cover', transparency: 70 });
    s.rect({ x: 0.75, y: 0.75, w: 3.55, h: 6.0 }, { fill: 'FFFFFF', line: pal.dark, lineW: 3 });
    logosRow(s, { x: 0.95, y: 0.95, w: 3.15, h: 1.3 }, info.logos);
    if (info.event) s.text({ x: 0.85, y: 2.45, w: 3.35, h: 1.7 }, info.event, { size: 26, bold: true, color: pal.dark, align: 'center', valign: 'middle', font: font.head, fit: true, min: 16 });
    if (info.icon) s.icon(info.icon, { x: 1.9, y: 4.5, w: 1.25, h: 1.25 }, { color: pal.dark });
    const tx = 4.65, tw = W - tx - 0.4;
    if (closing) { s.text({ x: tx, y: 1.4, w: tw, h: 4.5 }, info.closingText || 'THANK\nYOU', { size: 88, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', font: font.head, fit: true, min: 54 }); return; }
    s.text({ x: tx, y: 1.35, w: tw, h: 1.9 }, String(info.team || '').toUpperCase(), { size: 50, bold: true, color: 'FFFFFF', align: 'left', valign: 'middle', font: font.head, fit: true, min: 30 });
    let y = 3.3;
    if (info.subtitle) { s.text({ x: tx, y, w: tw, h: 0.5 }, String(info.subtitle).toUpperCase(), { size: 18, bold: true, color: 'FFFFFF', valign: 'middle', fit: true, min: 12 }); y += 0.6; }
    const names = (info.members || []).map(m => m.detail ? `**${m.name}**   ${m.detail}` : `**${m.name}**`);
    if (names.length) s.text({ x: tx, y, w: tw, h: 5.95 - y }, names, { size: 16, color: 'FFFFFF', valign: 'top', fit: true, min: 11 });
  },
  // Text on the left, image on the right (BeCon Carbon Zero)
  halfImage(s, info, closing) {
    const { pal, font } = s.ctx;
    const iw = 5.9;
    if (info.background) s.image({ x: W - iw, y: 0, w: iw, h: H }, info.background, { fit: 'cover' });
    else s.rect({ x: W - iw, y: 0, w: iw, h: H }, { fill: pal.primary });
    s.shape('rtTriangle', { x: W - iw - 0.01, y: 0, w: 1.2, h: H }, { fill: 'FFFFFF', flipH: false, rotate: 180 });
    s.rect({ x: 0.55, y: 0.6, w: 0.06, h: 1.0 }, { fill: pal.primary });
    if (info.event) s.text({ x: 0.75, y: 0.55, w: 5.9, h: 0.6 }, info.event, { size: 26, bold: true, color: pal.primary, valign: 'middle', font: font.head, fit: true, min: 18, margin: 0 });
    if (info.subtitle) s.text({ x: 0.75, y: 1.12, w: 5.9, h: 0.45 }, info.subtitle, { size: 16, color: pal.grey, valign: 'top', fit: true, min: 11, margin: 0 });
    logosRow(s, { x: 0.75, y: 2.2, w: 5.4, h: 1.6 }, info.logos);
    if (closing) { s.text({ x: 0.75, y: 4.0, w: 5.9, h: 1.4 }, info.closingText || 'THANK YOU', { size: 54, bold: true, color: pal.primary, valign: 'middle', font: font.head, margin: 0 }); return; }
    s.text({ x: 0.75, y: 4.6, w: 5.9, h: 0.7 }, String(info.team || '').toUpperCase(), { size: 30, bold: true, color: pal.primary, valign: 'middle', font: font.head, fit: true, min: 18, margin: 0 });
    const names = (info.members || []).map(m => m.name).join('  |  ');
    if (names) s.text({ x: 0.75, y: 5.35, w: 5.9, h: 0.5 }, names, { size: 14, color: pal.text, valign: 'top', fit: true, min: 10, margin: 0 });
  },
  // Full image + white card with logo, team, college and names (MarkIIT)
  cardOnImage(s, info, closing) {
    const { pal, font } = s.ctx;
    if (info.background) s.image({ x: 0, y: 0, w: W, h: H }, info.background, { fit: 'cover' });
    else s.rect({ x: 0, y: 0, w: W, h: H }, { fill: pal.primary });
    s.rect({ x: 1.0, y: 0.8, w: 8.6, h: 5.9 }, { fill: pal.mid });
    s.rect({ x: 0.75, y: 0.6, w: 8.6, h: 5.9 }, { fill: 'FFFFFF' });
    logosRow(s, { x: 1.0, y: 0.8, w: 8.1, h: 1.7 }, info.logos);
    if (closing) { s.text({ x: 0.9, y: 2.8, w: 8.3, h: 1.6 }, info.closingText || 'THANK YOU', { size: 56, bold: true, color: pal.primary, align: 'center', valign: 'middle', font: font.head }); return; }
    if (info.event) s.text({ x: 0.9, y: 2.6, w: 8.3, h: 0.55 }, info.event, { size: 22, bold: true, color: pal.primary, align: 'center', valign: 'middle', fit: true, min: 14 });
    if (info.team) s.text({ x: 0.9, y: 3.2, w: 8.3, h: 0.6 }, String(info.team).toUpperCase(), { size: 26, bold: true, color: pal.text, align: 'center', valign: 'middle', font: font.head, fit: true, min: 16 });
    if (info.subtitle) s.text({ x: 0.9, y: 3.8, w: 8.3, h: 0.45 }, String(info.subtitle).toUpperCase(), { size: 18, bold: true, color: pal.text, align: 'center', valign: 'middle', fit: true, min: 12 });
    const ms = info.members || [];
    if (ms.length) {
      const cw = 8.3 / ms.length;
      ms.forEach((m, i) => {
        s.text({ x: 0.9 + i * cw, y: 4.55, w: cw, h: 0.4 }, String(m.name).toUpperCase(), { size: 16, bold: true, color: pal.text, align: 'center', valign: 'middle', fit: true, min: 10, margin: 0 });
        if (m.detail) s.text({ x: 0.9 + i * cw, y: 4.95, w: cw, h: 0.3 }, m.detail, { size: 11, color: pal.grey, align: 'center', valign: 'top', fit: true, min: 8, margin: 0 });
      });
    }
  },
};

module.exports = { SKINS, TEMPLATES, HEADERS, FOOTERS, TITLES, W, H, M, FY, FH };
