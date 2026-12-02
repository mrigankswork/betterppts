#!/usr/bin/env node
// Build the sample deck in every template, render through PowerPoint and write
// previews/<template>.jpg (title slide + 3 content slides) and previews/all-templates.jpg.
//   node engine/tools/make-previews.js [template ...]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..', '..');
const DEFAULT_PALETTE = { classic: 'maroon', policy: 'navy', blueprint: 'navyGreen', spotlight: 'navyGold', chevron: 'cyan' };
const LABEL = {
  classic: 'classic (Case 180 / Dalberg): tinted title box, light bars + pale sub-strips, grey boxes',
  policy: 'policy (Macromania / Conquonomics): navy banner, big light bars, navy-outlined boxes, light-blue table headers',
  blueprint: 'blueprint (BeCon): no bars - grey-blue cards with bold headings, sentence case, white boxes',
  spotlight: 'spotlight (dot. / MarkOn): navy + yellow strip, light bars, yellow sub-strips, outlined boxes',
  chevron: 'chevron (MarkIIT / Refurbin): cyan banner, dashed cyan frames around blocks, chevron runner',
};
// Slides shown per template: title + the market dashboard (same in all, for comparison) + two that suit the template.
const PICK = { classic: [1, 2, 5, 6], policy: [1, 2, 4, 10], blueprint: [1, 2, 3, 6], spotlight: [1, 2, 6, 8], chevron: [1, 2, 6, 11] };
const templates = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(DEFAULT_PALETTE);
const outDir = path.join(ROOT, 'previews');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const made = [];
  for (const t of templates) {
    const pal = DEFAULT_PALETTE[t] || 'navy';
    const pptx = path.join(ROOT, 'examples', 'out', `sample-${t}-${pal}.pptx`);
    execFileSync('node', [path.join(ROOT, 'examples', 'sample-deck.js'), t, pal, pptx], { stdio: 'inherit' });
    execFileSync('node', [path.join(__dirname, 'render.js'), pptx], { stdio: 'pipe' });
    const rdir = pptx.replace(/\.pptx$/, '-render');
    const W = 800, H = 450, G = 12, top = 46;
    const tiles = await Promise.all((PICK[t] || [1, 2, 4, 6]).map(n => sharp(path.join(rdir, `slide-${n}.jpg`)).resize(W, H).toBuffer()));
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${2 * W + 3 * G}" height="${top}"><text x="${G}" y="31" font-family="Arial" font-weight="bold" font-size="24" fill="#1F1F1F">${LABEL[t] || t}</text></svg>`);
    const file = path.join(outDir, `${t}.jpg`);
    await sharp({ create: { width: 2 * W + 3 * G, height: top + 2 * H + 2 * G, channels: 3, background: '#E6E6E6' } })
      .composite([{ input: svg, left: 0, top: 0 }, ...tiles.map((b, i) => ({ input: b, left: G + (i % 2) * (W + G), top: top + Math.floor(i / 2) * (H + G) }))])
      .jpeg({ quality: 82 }).toFile(file);
    made.push(file);
    console.log(file);
  }
  if (made.length > 1) {
    const metas = await Promise.all(made.map(f => sharp(f).metadata()));
    const w = metas[0].width, h = metas[0].height, sc = 0.5;
    const bufs = await Promise.all(made.map(f => sharp(f).resize(Math.round(w * sc)).toBuffer()));
    const tw = Math.round(w * sc), th = Math.round(h * sc), nc = 2, nr = Math.ceil(bufs.length / nc);
    const all = path.join(outDir, 'all-templates.jpg');
    await sharp({ create: { width: nc * tw + (nc + 1) * 10, height: nr * th + (nr + 1) * 10, channels: 3, background: '#FFFFFF' } })
      .composite(bufs.map((b, i) => ({ input: b, left: 10 + (i % nc) * (tw + 10), top: 10 + Math.floor(i / nc) * (th + 10) })))
      .jpeg({ quality: 82 }).toFile(all);
    console.log(all);
  }
})().catch(e => { console.error(e.message || e); process.exit(1); });
