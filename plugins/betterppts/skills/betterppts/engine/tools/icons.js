#!/usr/bin/env node
// Flaticon UIcons helper.
//   node icons.js search <word> [word...] [--style rr|sr|br|rs|ss|bs|tr|ts]   -> matching icon names
//   node icons.js sheet <name> [name...] [--color 8B1A3D] [--out file.png]   -> preview strip of icons
const path = require('path');
const icons = require('../lib/icons');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const style = opt('--style', 'rr');
const color = opt('--color', '1F1F1F');
const out = opt('--out', path.join(process.cwd(), 'icon-preview.png'));
const cmd = args.shift();

(async () => {
  if (cmd === 'search') {
    const res = icons.search(args, style, 80);
    if (!res.length) console.log('No match. Try a broader or different word (e.g. "money", "user", "chart", "truck", "leaf").');
    else console.log(res.map(n => (style === 'rr' ? n : `${style}:${n}`)).join('\n'));
  } else if (cmd === 'sheet') {
    const sharp = require('sharp');
    const px = 128, files = [];
    for (const n of args) files.push(await icons.render(n, color, path.join(process.cwd(), '.cache', 'icons'), px));
    const labels = args.map((n, i) => ({ input: Buffer.from(`<svg width="${px + 40}" height="22"><text x="4" y="15" font-size="11" font-family="Arial">${n.slice(0, 26)}</text></svg>`), left: i * (px + 40), top: px + 4 }));
    await sharp({ create: { width: args.length * (px + 40), height: px + 28, channels: 4, background: '#FFFFFF' } })
      .composite([...files.map((f, i) => ({ input: f, left: i * (px + 40) + 20, top: 0 })), ...labels]).png().toFile(out);
    console.log(out);
  } else {
    console.log('Usage: node icons.js search <words> [--style rr] | node icons.js sheet <names...> [--color HEX] [--out file.png]');
  }
})().catch(e => { console.error(e.message); process.exit(1); });
