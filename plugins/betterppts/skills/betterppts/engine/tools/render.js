#!/usr/bin/env node
// Render a .pptx through the user's Microsoft PowerPoint (AppleScript on macOS, COM via PowerShell on Windows)
// -> PDF -> slide JPGs + contact sheets.
// Usage: node render.js deck.pptx [--out DIR] [--slides 2,5-7] [--dpi 110] [--keep-open]
// Outputs: <deck>.pdf next to the pptx (the submission PDF), DIR/slide-N.jpg, DIR/sheet-N.jpg (2x3 grid).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
if (!args.length || args[0] === '-h') { console.log('Usage: node render.js deck.pptx [--out DIR] [--slides 1,3-5] [--dpi 110]'); process.exit(0); }
const deck = path.resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const outDir = path.resolve(opt('--out', deck.replace(/\.pptx$/i, '') + '-render'));
const dpi = opt('--dpi', '110');
const slides = opt('--slides', null);

const isWin = process.platform === 'win32';
if (!isWin && process.platform !== 'darwin') {
  console.error('Rendering needs Microsoft PowerPoint on macOS or Windows. The .pptx is built; check it and export the PDF by hand.');
  process.exit(1);
}
const wanted = [];
if (slides) for (const part of slides.split(',')) { const [a, b] = part.split('-').map(Number); for (let i = a; i <= (b || a); i++) wanted.push(i); }

// Windows: PowerPoint writes both the PDF and the slide JPGs, so no pdftoppm is needed.
// Paths travel in environment variables, never inside the script text.
function renderWindows() {
  const pdfOut = deck.replace(/\.pptx$/i, '.pdf');
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(outDir)) if (/^(slide|sheet)-\d+\.jpg$/.test(f)) fs.rmSync(path.join(outDir, f));
  const ps = [
    "$ErrorActionPreference = 'Stop'",
    '$app = New-Object -ComObject PowerPoint.Application',
    '$wasEmpty = $app.Presentations.Count -eq 0',
    '$p = $app.Presentations.Open($env:BP_IN, -1, 0, 0)',
    'try {',
    '  $p.SaveAs($env:BP_PDF, 32)',
    "  $want = @($env:BP_SLIDES -split ',' | Where-Object { $_ })",
    '  $w = 1467; $h = [int]($w * $p.PageSetup.SlideHeight / $p.PageSetup.SlideWidth)',
    '  foreach ($s in $p.Slides) {',
    '    if ($want.Count -eq 0 -or $want -contains [string]$s.SlideIndex) {',
    "      $s.Export((Join-Path $env:BP_OUT ('slide-' + $s.SlideIndex + '.jpg')), 'JPG', $w, $h)",
    '    }',
    '  }',
    '} finally { $p.Close(); if ($wasEmpty) { $app.Quit() } }',
  ].join('\n');
  try {
    execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], {
      stdio: 'pipe', timeout: 300000,
      env: { ...process.env, BP_IN: deck, BP_PDF: pdfOut, BP_OUT: outDir, BP_SLIDES: wanted.join(',') },
    });
  } catch (e) {
    console.error('PowerPoint export failed:', (e.stderr || e.message).toString());
    console.error('Check that desktop PowerPoint is installed and signed in, close any open dialog, then run again.');
    process.exit(1);
  }
  return pdfOut;
}

function renderMac() {
  // PowerPoint is sandboxed; it reliably reads/writes inside this skill's .render folder.
  const work = path.join(__dirname, '..', '..', '.render');
  fs.mkdirSync(work, { recursive: true });
  // Fixed file names: macOS asks once to grant PowerPoint access; reusing the same paths avoids repeat prompts.
  const inP = path.join(work, 'deck.pptx'), outP = path.join(work, 'deck.pdf');
  fs.rmSync(outP, { force: true });
  fs.copyFileSync(deck, inP);

  const script = `
  on run argv
    set inPath to item 1 of argv
    set outPath to item 2 of argv
    set wasRunning to application "Microsoft PowerPoint" is running
    tell application "Microsoft PowerPoint"
      open (POSIX file inPath)
      delay 1
      set p to active presentation
      save p in (POSIX file outPath) as save as PDF
      close p saving no
      if not wasRunning and (count of presentations) is 0 then quit
    end tell
    return "ok"
  end run`;
  const scriptFile = path.join(work, 'export.applescript');
  fs.writeFileSync(scriptFile, script);
  try {
    execFileSync('osascript', [scriptFile, inP, outP], { stdio: 'pipe', timeout: 300000 });
  } catch (e) {
    console.error('PowerPoint export failed:', (e.stderr || e.message).toString());
    console.error('PowerPoint is probably showing a dialog. Ask the user to switch to PowerPoint: if it asks to GRANT FILE ACCESS, click Select/Grant (choose the .render folder if offered);');
    console.error('if it offers to REPAIR the file, the pptx is malformed (run the validator). Then re-run this command. Error -9074 = blocked by a dialog.');
    process.exit(1);
  }
  if (!fs.existsSync(outP)) { console.error('No PDF produced.'); process.exit(1); }
  const pdf = deck.replace(/\.pptx$/i, '.pdf');
  fs.copyFileSync(outP, pdf);
  fs.rmSync(inP, { force: true }); fs.rmSync(outP, { force: true });

  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(outDir)) if (/^(slide|sheet)-\d+\.jpg$/.test(f)) fs.rmSync(path.join(outDir, f));
  const pages = [];
  if (slides) {
    for (const part of slides.split(',')) { const [a, b] = part.split('-').map(Number); for (let i = a; i <= (b || a); i++) pages.push(i); }
  }
  const ppm = (first, last) => execFileSync('pdftoppm', ['-jpeg', '-r', dpi, ...(first ? ['-f', String(first), '-l', String(last)] : []), pdf, path.join(outDir, 'slide')]);
  if (pages.length) pages.forEach(p => ppm(p, p)); else ppm();
  return pdf;
}

const pdf = isWin ? renderWindows() : renderMac();
// normalise names to slide-N.jpg
const imgs = fs.readdirSync(outDir).filter(f => /^slide-\d+\.jpg$/.test(f)).map(f => {
  const n = parseInt(f.match(/\d+/)[0], 10); const nf = `slide-${n}.jpg`;
  if (nf !== f) fs.renameSync(path.join(outDir, f), path.join(outDir, nf));
  return { n, file: path.join(outDir, nf) };
}).sort((a, b) => a.n - b.n);

(async () => {
  const sharp = require('sharp');
  const W = 900, per = 6, colsN = 2;
  const sheets = [];
  for (let s = 0; s < imgs.length; s += per) {
    const chunk = imgs.slice(s, s + per);
    const tiles = await Promise.all(chunk.map(async im => {
      const buf = await sharp(im.file).resize({ width: W }).toBuffer();
      const meta = await sharp(buf).metadata();
      const label = Buffer.from(`<svg width="60" height="26"><rect width="60" height="26" fill="#FF00AA"/><text x="8" y="19" font-size="16" font-family="Arial" fill="white">${im.n}</text></svg>`);
      return { buf: await sharp(buf).composite([{ input: label, top: meta.height - 26, left: W - 60 }]).toBuffer(), h: meta.height };
    }));
    const th = Math.max(...tiles.map(t => t.h));
    const rowsN = Math.ceil(tiles.length / colsN);
    const sheet = path.join(outDir, `sheet-${s / per + 1}.jpg`);
    await sharp({ create: { width: colsN * W + (colsN - 1) * 10, height: rowsN * th + (rowsN - 1) * 10, channels: 3, background: '#808080' } })
      .composite(tiles.map((t, i) => ({ input: t.buf, left: (i % colsN) * (W + 10), top: Math.floor(i / colsN) * (th + 10) })))
      .jpeg({ quality: 85 }).toFile(sheet);
    sheets.push(sheet);
  }
  console.log(`PDF: ${pdf}`);
  console.log('Slides:'); imgs.forEach(i => console.log('  ' + i.file));
  console.log('Sheets:'); sheets.forEach(s => console.log('  ' + s));
})();
