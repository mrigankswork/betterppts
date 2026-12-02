#!/usr/bin/env node
// Download the colour icons named in assets/icons-color/map.json into your own cache.
// Icons: Hilmy Abiyyu A. on Flaticon. Check Flaticon's licence; free use needs attribution.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const map = require('../assets/icons-color/map.json');
const out = process.env.CASECOMP_ICONS || path.join(os.homedir(), '.cache', 'betterppts', 'icons');
const ids = [...new Set(Object.values(map.icons))].filter(id => !fs.existsSync(path.join(out, `icon-${id}.png`)));
if (!ids.length) { console.log('All icons already in ' + out); process.exit(0); }
execFileSync('node', [path.join(__dirname, 'flaticon-fetch.js'), ...ids.map(String), '--name', Array(ids.length).fill('icon').join(','), '--out', out], { stdio: 'inherit' });
