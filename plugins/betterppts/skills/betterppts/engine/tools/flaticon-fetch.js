#!/usr/bin/env node
// Download colorful Flaticon icons (PNG, 512px) by icon id or flaticon.com URL, after finding them in Chrome.
//   node flaticon-fetch.js <id|url> [<id|url> ...] [--out assets/icons] [--name a,b,c]
// Icon page URLs look like https://www.flaticon.com/free-icon/growth_1170576 -> id 1170576.
// Files come from Flaticon's public CDN (cdn-icons-png.flaticon.com). Free icons need attribution:
// keep the printed credit lines and put them on the appendix/sources slide.
const fs = require('fs');
const path = require('path');
const https = require('https');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const out = path.resolve(opt('--out', 'assets/icons'));
const names = (opt('--name', '') || '').split(',').filter(Boolean);
if (!args.length) { console.log('Usage: node flaticon-fetch.js <id|url>... [--out DIR] [--name n1,n2]'); process.exit(0); }
fs.mkdirSync(out, { recursive: true });

function get(url) {
  return new Promise((res, rej) => https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return res(get(r.headers.location));
    if (r.statusCode !== 200) return rej(new Error(`HTTP ${r.statusCode} for ${url}`));
    const chunks = []; r.on('data', c => chunks.push(c)); r.on('end', () => res(Buffer.concat(chunks)));
  }).on('error', rej));
}

(async () => {
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const m = String(a).match(/(\d{3,})(?:\D*$)/);
    if (!m) { console.error(`Cannot find an icon id in "${a}"`); continue; }
    const id = m[1];
    const slug = (String(a).match(/free-icon\/([a-z0-9-]+)_\d+/) || [])[1];
    const url = `https://cdn-icons-png.flaticon.com/512/${Math.floor(Number(id) / 1000)}/${id}.png`;
    try {
      const buf = await get(url);
      const file = path.join(out, `${names[i] || slug || 'icon'}-${id}.png`);
      fs.writeFileSync(file, buf);
      console.log(`${file}\n  credit: Icon by Flaticon (flaticon.com), id ${id}${slug ? ` "${slug.replace(/-/g, ' ')}"` : ''}`);
    } catch (e) { console.error(`${id}: ${e.message}`); }
  }
})();
