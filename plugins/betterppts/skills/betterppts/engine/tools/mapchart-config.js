#!/usr/bin/env node
// Write a mapchart.net "India" save file (mapchartSave__india__*.txt) from a simple map spec,
// so the agent can load it on https://www.mapchart.net/india.html (Save/Load -> Load configuration,
// or drag the .txt onto the page) and then "Download Map" as PNG.
//
//   node mapchart-config.js map.json [--out mapchartSave__india__deck.txt]
//
// map.json:
// { "groups": [ {"label": "Phase 1 launch", "color": "#8B1A3D", "states": ["Maharashtra", "Karnataka"]},
//               {"label": "Phase 2", "color": "#D99AAE", "states": ["Tamil Nadu", "Delhi"]} ],
//   "default": "#D9D9D9", "borders": "#FFFFFF", "title": "", "legend": true, "legendPosition": "bottom_left" }
const fs = require('fs');
const path = require('path');

const IDS = ['Andaman_and_Nicobar_Islands', 'Andhra_Pradesh', 'Arunachal_Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra_and_Nagar_Haveli_and_Daman_and_Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal_Pradesh', 'Jammu_and_Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya_Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil_Nadu', 'Telangana', 'Tripura', 'Uttar_Pradesh',
  'Uttarakhand', 'West_Bengal'];
// Areas MapChart draws separately; India's official map colors them with J&K / Ladakh.
const LINKED = { Jammu_and_Kashmir: ['Jammu_and_Kashmir_disp'], Ladakh: ['Ladakh_disp'] };
const ALIAS = { 'j&k': 'Jammu_and_Kashmir', 'jammu & kashmir': 'Jammu_and_Kashmir', 'nct of delhi': 'Delhi', 'new delhi': 'Delhi', orissa: 'Odisha', pondicherry: 'Puducherry', 'andaman & nicobar': 'Andaman_and_Nicobar_Islands', 'andaman and nicobar': 'Andaman_and_Nicobar_Islands', 'dnh & dd': 'Dadra_and_Nagar_Haveli_and_Daman_and_Diu', uttaranchal: 'Uttarakhand', 'up': 'Uttar_Pradesh', 'mp': 'Madhya_Pradesh', 'tn': 'Tamil_Nadu', 'wb': 'West_Bengal' };

function toId(name) {
  const k = String(name).trim().toLowerCase();
  if (ALIAS[k]) return ALIAS[k];
  const id = IDS.find(x => x.toLowerCase() === k.replace(/&/g, 'and').replace(/\s+/g, '_'));
  if (!id) throw new Error(`Unknown state/UT "${name}". Valid: ${IDS.map(x => x.replace(/_/g, ' ')).join(', ')}`);
  return id;
}

function build(spec) {
  const groups = {};
  const list = spec.groups || Object.entries(spec.states || {}).map(([st, color]) => ({ label: '', color, states: [st] }));
  for (const g of list) {
    const color = ('#' + String(g.color).replace('#', '')).toLowerCase();
    const paths = [];
    for (const st of g.states) { const id = toId(st); paths.push(id, ...(LINKED[id] || [])); }
    if (!groups[color]) groups[color] = { label: g.label || '', paths: [] };
    groups[color].paths.push(...paths);
  }
  const def = ('#' + String(spec.default || 'D9D9D9').replace('#', '')).toLowerCase();
  return {
    groups, title: spec.title || '', hidden: [], background: '#ffffff', borders: ('#' + String(spec.borders || 'ffffff').replace('#', '')).toLowerCase(),
    legendFont: spec.legendFont || 'Open Sans', legendFontColor: '#000000', legendBorderColor: '#00000000', legendBgColor: '#00000000',
    legendWidth: 150, legendBoxShape: 'square', legendTitleMode: 'attached', areBordersShown: true, defaultColor: def,
    labelsColor: '#000000', labelsFont: 'Arial', strokeWidth: spec.strokeWidth || 'medium', areLabelsShown: !!spec.labels,
    uncoloredScriptColor: '#ffff33', zoomLevel: '1.00', zoomX: '0.00', zoomY: '0.00', v6: true, page: 'india',
    legendPosition: spec.legendPosition || 'bottom_left', legendSize: 'medium', legendTranslateX: '0.00',
    legendStatus: spec.legend === false ? 'hide' : 'show', scalingPatterns: true, legendRowsSameColor: true, legendColumnCount: 1,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (!args.length) { console.log('Usage: node mapchart-config.js map.json [--out file.txt] [--js]'); process.exit(0); }
  const i = args.indexOf('--out');
  const spec = JSON.parse(fs.readFileSync(args[0], 'utf8'));
  const out = path.resolve(i >= 0 ? args[i + 1] : `mapchartSave__india__${path.basename(args[0], '.json')}.txt`);
  const text = JSON.stringify(build(spec));
  fs.writeFileSync(out, text);
  console.log(out);
  // --js: write a snippet to run on https://www.mapchart.net/india.html (Chrome javascript tool).
  // It fills the Save/Load textarea and presses its "Upload" button, so no file dialog is needed.
  if (args.includes('--js')) {
    const js = `(() => { const t = document.getElementById('upload-config-textarea'); const b = document.getElementById('upload-config');\n` +
      `  if (!t || !b) return 'mapchart load controls not found - use Save/Load > Upload configuration manually';\n` +
      `  t.value = ${JSON.stringify(text)};\n  b.click(); return 'config loaded'; })()`;
    const jsOut = out.replace(/\.txt$/, '') + '.load.js';
    fs.writeFileSync(jsOut, js);
    console.log(jsOut);
  }
}
module.exports = { build, toId, IDS };
