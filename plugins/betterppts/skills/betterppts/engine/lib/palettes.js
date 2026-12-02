// Color palettes distilled from the winning example decks (hex, no '#').
// Every palette exposes the same keys so templates/components never hard-code a color.
//   primary  - main brand color (section bars, table headers, title text)
//   dark     - deeper shade (title-slide bands, emphasis)
//   mid      - mid tone (secondary bars, chart series 2)
//   tint2    - light tone (sub-header bars, chart series 3)
//   tint     - very light wash (panel fills, title box)
//   accent   - contrast color used sparingly (highlights, active markers, callouts)
//   onAccent - readable text color on top of `accent`

const base = {
  text: '1F1F1F', grey: '6B6B6B', light: 'A6A6A6', line: 'BFBFBF', faint: 'F2F2F2', white: 'FFFFFF',
  good: '2E9E5B', warn: 'E9A800', bad: 'D64541',
};

const PALETTES = {
  maroon: { label: 'Maroon (Case 180 / Dalberg, MarkOn)', primary: '8B1A3D', dark: '5E0F28', mid: 'B8506F', tint2: 'E2B3C2', tint: 'F5E4EA', accent: 'BC1823', onAccent: 'FFFFFF' },
  navy: { label: 'Navy (Macromania, Conquonomics)', primary: '0D1B44', dark: '07102B', mid: '3C5278', tint2: 'B6C6E3', tint: 'E6ECF6', accent: '1B8ADA', onAccent: 'FFFFFF' },
  navyGold: { label: 'Navy + Yellow (Pain & Company / dot.)', primary: '1B2A47', dark: '0F1A30', mid: '3C5275', tint2: 'C2CBDB', tint: 'EEF1F6', accent: 'FFC20E', onAccent: '1B2A47' },
  navyGreen: { label: 'Navy + Green (BeCon / Carbon Zero)', primary: '0F3967', dark: '0A2747', mid: '21538E', tint2: 'B4C4D8', tint: 'E4EAF2', accent: '7DB72F', onAccent: 'FFFFFF' },
  crimson: { label: 'Crimson Red (Policy Knights / GDI)', primary: 'C00000', dark: '8A0000', mid: 'D9534F', tint2: 'F4B6B6', tint: 'FCE8E8', accent: '404040', onAccent: 'FFFFFF' },
  teal: { label: 'Deep Teal + Black (Jesters & Knights)', primary: '0B4F5C', dark: '06303A', mid: '2E7A88', tint2: 'A9CDD4', tint: 'E5F1F3', accent: 'E07A1F', onAccent: 'FFFFFF' },
  cyan: { label: 'Cyan + Navy (MarkIIT / Refurbin)', primary: '1F4E78', dark: '163A5A', mid: '2FA8C9', tint2: 'A8DDEB', tint: 'E6F5FA', accent: 'F5A623', onAccent: '1F1F1F' },
  forest: { label: 'Forest Green (180DC guide style)', primary: '1E5631', dark: '123A20', mid: '4F8A5B', tint2: 'BFD9B5', tint: 'EAF3E5', accent: '8DC63F', onAccent: '123A20' },
};

function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }
function hexToRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
function rgbToHex(r) { return r.map(v => clamp(v).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function mix(hexA, hexB, t) { const a = hexToRgb(hexA), b = hexToRgb(hexB); return rgbToHex(a.map((v, i) => v + (b[i] - v) * t)); }
function luminance(hex) {
  const c = hexToRgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function readableOn(hex) { return luminance(hex) > 0.45 ? '1F1F1F' : 'FFFFFF'; }

// Build a full palette from one brand color (and optionally an accent).
// Default accent by brand hue, following the example decks:
// blues/purples -> amber-orange, greens/teals -> amber, reds/oranges/pinks -> charcoal, greys -> amber.
function complement(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.08) return 'F5A623';
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = ((h * 60) % 360 + 360) % 360;
  if (h >= 190 && h < 300) return 'F28C28';
  if (h >= 75 && h < 190) return 'F5A623';
  return '404040';
}

function paletteFrom(primary, accent) {
  primary = primary.replace('#', '').toUpperCase();
  const acc = (accent || complement(primary)).replace('#', '').toUpperCase();
  return {
    label: `Custom (${primary})`, primary, dark: mix(primary, '000000', 0.35), mid: mix(primary, 'FFFFFF', 0.3),
    tint2: mix(primary, 'FFFFFF', 0.7), tint: mix(primary, 'FFFFFF', 0.9), accent: acc, onAccent: readableOn(acc),
  };
}

function resolvePalette(p) {
  let pal;
  if (!p) pal = PALETTES.maroon;
  else if (typeof p === 'string') {
    if (PALETTES[p]) pal = PALETTES[p];
    else if (/^#?[0-9a-f]{6}$/i.test(p)) pal = paletteFrom(p);
    else throw new Error(`Unknown palette "${p}". Use one of: ${Object.keys(PALETTES).join(', ')} or a hex color.`);
  } else if (p.primary && !p.tint) pal = paletteFrom(p.primary, p.accent);
  else pal = p;
  const out = { ...base, ...pal };
  for (const k of Object.keys(out)) if (typeof out[k] === 'string' && k !== 'label') out[k] = out[k].replace('#', '').toUpperCase();
  out.onPrimary = readableOn(out.primary);
  out.series = [out.primary, out.accent, out.mid, out.tint2, out.dark, out.light];
  return out;
}

module.exports = { PALETTES, resolvePalette, paletteFrom, mix, readableOn, luminance };
