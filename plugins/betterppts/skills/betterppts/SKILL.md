---
name: betterppts
description: Build case-competition / consulting-style PowerPoint decks (.pptx + PDF) in a dense winning-deck house style - very dense 16:9 slides with section bars, a bottom runner, KPI cards, process flows and diagrams, issue trees, 2x2s, roadmaps, risk tables, India maps from mapchart.net, original multicolour icons, photos, Open Sans 12. Asks setup questions (colours, font, template, slide count), then proposes custom design and diagram plans built from this case's own logic, then writes and renders the deck. Use for "/betterppts", "make a case comp deck", "case competition presentation", "B-school case ppt", "consulting-style slides for this case".
---

# Case competition decks

Builds the deck with a Node engine on top of pptxgenjs, checks it by rendering through the user's PowerPoint, and hands over a `.pptx` plus the submission PDF.

```
SKILL=<this skill's base directory>   # the folder that holds this SKILL.md
```

Claude Code shows the base directory when the skill loads. Use that absolute path wherever `$SKILL` or `<SKILL>` appears.

### First run
1. If `$SKILL/engine/node_modules` is missing, ask the user, then run `npm install` in `$SKILL/engine`.
2. Final rendering needs desktop Microsoft PowerPoint on macOS or Windows. Elsewhere, build the `.pptx` and tell the user that the visual check and PDF export have to be done by hand.

On **Windows**: write paths in `require(...)` with forward slashes, quote paths that contain spaces, and use `start "" <file>` where these steps say `open`. Rendering needs no `pdftoppm` there; macOS needs it (`brew install poppler`).

| Need | Read |
|---|---|
| Engine API: every component, its options, and slide recipes | `reference/components.md` |
| The 5 templates and 8 palettes, and when to suggest each | `reference/templates.md` |
| Starting spines per case type, and slide budgets for 5/8/10/12 slides | `reference/storylines.md` |
| **Custom design plans:** how to derive diagrams from a case and pitch them (required for round 2) | `reference/design-plans.md` |
| House style: what makes these decks look like the winning ones | `reference/style-guide.md` |
| Icons (bundled colour set, line UIcons), India maps (mapchart.net via Chrome), logos, photos | `reference/assets.md` |
| A full working deck that uses most components | `examples/sample-deck.js` |

## Workflow

### 0. Read the case first

Read everything the user gave you: the case PDF or brief, data, earlier submissions, and the competition rules. Note these down:
- client and problem
- what the deliverable asks for
- round (prelims or finals)
- slide limit, excluding the title and appendix if the rules say so
- required format (PDF or PPT)
- team name, members, college, logos

Classify the case type, since `reference/storylines.md` is organised by it: market entry, growth/GTM, marketing/brand, product, profitability/ops, policy/social, investment/M&A, or tech/digital. When the user only says "make me a case deck", ask them for the case material in plain text first.

### 1. Setup: look and feel, then custom design plans

Tailor every option to the case. Don't offer a generic list. Put the recommended option first and mark it "(Recommended)".

Before round 1, run `open "$SKILL/previews/all-templates.jpg"` so the template previews are on screen while the user answers. Each template also has its own preview at `previews/<name>.jpg`.

**Round 1: look and feel** (one call, 4 questions)
1. **Colours.** Offer 3 palettes from `reference/templates.md` that fit the client's brand or the theme (for example `navyGreen` for sustainability, `crimson` for a red brand). Show the hex codes in `preview`. "Other" takes a brand hex, e.g. `#0B5ED7`, with an optional accent hex.
2. **Font.**
   - Open Sans 12 (Recommended, the house default)
   - Calibri 12
   - Arial 11
   - IBM Plex Sans Condensed 12 (fits more text)
   
   Headings use the same font unless the user asks otherwise.
3. **Template.** Offer 3–4 of the 5 templates, chosen for the case and the round. Give each an ASCII `preview` of its header and runner, taken from `reference/templates.md`.
4. **Slide count.** Base this on the rules. For example: "5 + appendix (Recommended, rules cap at 5)", "8 + appendix", "10 + appendix", "12–15 (finals)".

**Before round 2: design the plans.** Follow `reference/design-plans.md`. Never offer a generic menu of storylines, templates or visual types. Work out this case's logic, then write **3 distinct design plans** made for it. Each has:
- a name and a coined framework drawn from the case
- the argument in one line
- every main slide with its action title and its **signature diagram**, filled with this case's actual labels
- an ASCII sketch of the hero slide
- what it is strong at, and what it costs

**Round 2: design** (one call, 2–3 questions)
5. **Which design plan?** One option per plan, best first and marked "(Recommended)". The `preview` carries the whole plan, because the user may see only the dialog. "Other" lets them mix plans or describe their own.
6. **Extra or swapped diagrams** (`multiSelect`). Offer 3–4 further diagrams designed for this case, each named by what it shows ("How a complaint moves, with her drop-off points"), never by type alone ("flowchart"). Say which slide each would go on. Leave out anything the rules already require; that goes in anyway.
7. *(only if it matters)* **Icon look.** The default is the multicolour navy-outline set drawn bare (`iconSet: 'color'`). Ask only if the user or the brand suggests otherwise; the alternatives are line icons (`iconSet: 'line'`) or extra Flaticon icons they approve.

8. **Downloads.** Photos must be downloaded. If the user wants more or specific icons than the bundled set, offer Flaticon icons and ask approval with the list, source and size (`reference/assets.md`, section 2). Pick the candidates before round 2, then ask in round 2 with the file names, source and size, so the **first** draft already has them. Never download without a clear yes.

If team name, members, college or logos are missing, don't ask again. Use clear placeholders (`[Team name]`, grey logo boxes) and list them at the end.

### 2. Plan the storyline: `outline.md`

Create the case folder at `./<case-slug>/`, in the current directory unless the user named another place. Inside it, create `assets/` and write `outline.md`. Give one block per slide:
- section, as shown in the runner
- **action title**: the takeaway as a sentence, ≤ 14 words
- subtitle (the "so what"), optional
- the signature diagram from the chosen plan, and how it is built (engine component, or a custom drawing)
- layout of the other blocks (recipes in `reference/components.md`)
- content: the numbers, frameworks and blocks
- visuals: icons, map, chart
- source line

Every slide answers one question. The sequence must tell the story on its own. The appendix holds the detail: calculations, assumptions, sources, the Excel link, and icon credits.

The chosen design plan is the approval. Record it at the top of `outline.md`, including any swaps, then build straight away without a further check-in.

### 3. Get the assets (`reference/assets.md`)

- **Icons:** the colour set is bundled; use the names in `engine/assets/icons-color/map.json`. For a missing concept, draw a matching one, or, if the user wants specific icons, fetch Flaticon ones **only after they approve** (see `reference/assets.md`). Keep the style consistent.
- **India map:**
  1. Write `map.json`.
  2. Run `node "$SKILL/engine/tools/mapchart-config.js" map.json --js`.
  3. In Chrome, open https://www.mapchart.net/india.html and run the generated `.load.js` snippet.
  4. Click **Download Map** and move the PNG into `assets/`.
  
  Offline fallback: `node "$SKILL/engine/tools/india-map.js" map.json --out assets/india-map.png`.
- **Logos:** use the user's files. Otherwise download official logos into `assets/` and say where each came from.
- **Photos:** four is a good number: title background, closing background, and one each on two content slides (`await deck.photo(s, rect, file)`). Prefer the user's own; otherwise free-licence (Pexels or Unsplash). Don't use stock clip-art.

### 4. Write `deck.js` and build

```js
const path = require('path');
const ck = require('<SKILL>/engine/lib/casekit');
const { R, cols, rows, take, takeBottom, grid, inset } = ck;
const A = f => path.join(__dirname, 'assets', f);

(async () => {
  const deck = ck.createDeck({
    template: 'classic', palette: 'maroon',            // or palette: '#0B5ED7' / {primary, accent}
    font: { face: 'Open Sans', size: 12 },
    sections: ['Situation', 'Diagnosis', 'Solution', 'Implementation', 'Impact'],   // runner tabs
    logo: A('client-logo.png'),
  });
  deck.titleSlide({ event: 'CASE 360 | FINALS', subtitle: 'Scaling X beyond Y', team: 'Team Name',
    members: [{ name: 'A' }, { name: 'B' }], logos: [A('college.png'), A('event.png')], background: A('bg.jpg') });

  const s = deck.contentSlide({ title: 'Action title stating the takeaway', subtitle: 'So-what line',
    section: 'Situation', source: 'Source: IBEF 2025; team analysis' });
  const [kpi, body] = take(s.area, 0.78);
  s.kpiStrip(kpi, [{ value: '$1.9 Bn', label: 'Market size' }, { value: '14%', label: 'CAGR' }]);
  const [c1, c2] = cols(body, [1.2, 1]);
  s.issueTree(s.sectionBar(c1, 'Why growth stalled'), { root: '...', branches: [ /* ... */ ] });
  // ...
  deck.closingSlide({});
  await deck.save(path.join(__dirname, 'Team_Case.pptx'));
})().catch(e => { console.error(e); process.exit(1); });
```

Run `node deck.js` and fix **every** warning it prints. Warnings cover estimated text overflow, unknown icons and missing images. To fix one, shorten the text, widen or heighten the box, or move detail to the appendix. Don't shrink the text below 9pt.

### 5. Render, look, fix (required)

```bash
node "$SKILL/engine/tools/render.js" <case>/Team_Case.pptx
```

This opens the deck in the user's PowerPoint and exports `Team_Case.pdf` next to it. It also writes `Team_Case-render/slide-N.jpg` and `sheet-N.jpg`, contact sheets of 6 slides each. **Read every sheet image** and check for:
- clipped or overflowing text
- overlaps
- unbalanced empty areas
- icons that are missing or wrong
- a runner tab that doesn't match the section
- tiny text
- inconsistent colours
- placeholder boxes

Fix the issues in `deck.js`, rebuild and re-render. Repeat until the deck is clean, up to 3 rounds.

If the render fails with error -9074 or a timeout, PowerPoint is showing a dialog. Ask the user to switch to PowerPoint and answer it: "Grant access" should be granted, a sign-in can be closed. Then run the render again. A **repair** prompt means the pptx is malformed. In that case, run:

```bash
python3 <pptx-skill-folder>/scripts/office/validate.py file.pptx   # if a pptx skill is installed
```

### 6. Hand over

Give the user:
- the `.pptx` and `.pdf` paths
- the slide list (one line per slide)
- placeholders still to fill
- icon, photo and map credits added to the appendix
- the smallest text size used, and any claim you wrote from memory that needs verifying
- an offer to change things: swap the template or palette, cut slides, rework a section

Re-theming is cheap. Edit `template` or `palette` in `createDeck` and rebuild.

## Non-negotiables

- **Fill the slide.** Whitespace comes only from the gaps between blocks. No half-empty box, no loose list floating in a tall column.
- **At least one diagram on every content slide**, beside the tables: `s.strip(...)` process band, flow, funnel, issue tree, 2x2, roadmap or chart. Fill them with real content (legal steps, model figures, the user journey), never filler, and label team views and estimates.
- **Icons everywhere, one set.** Give every `sectionBar`, list item, KPI card, process step and risk row an icon from the bundled colour set. Draw them bare, with no coloured disc or box behind them. Don't mix families.
- **Credit them:** put `deck.iconCredit()` and the photographers in the appendix links. Say that people in photos have no link to the topic, especially on sensitive subjects.

- **These decks deliberately use** section bars, a bottom runner, tinted panels and dense layouts at 9–12pt. This follows the user's example decks. It overrides generic slide advice such as "no accent bars" or "14pt minimum".
- Use action titles everywhere. Every claim gets a number, and every number gets a source. Put a source line on every data slide.
- One idea per slide, with 2–4 blocks, each block under a `sectionBar`. Highlight key phrases with `==phrase==`. Don't write paragraphs; use short fragments.
- Diagrams are designed for the case. The engine components and `examples/diagram-templates.js` are building blocks, not a menu: adapt them, combine them, or draw a new one when the logic has a shape none of them fits.
- Build frameworks the way the examples do: a named acronym (IGNITE, PLAY), plus pillars, phases, a prioritisation matrix, KPIs, and risks with mitigations.
- Let the template skin style the body. Don't pass `style`, `border`, `fill` or `circle` unless you need a deliberate exception, or every template ends up looking the same. Always give `sectionBar` the whole block rect and draw into the rect it returns.
- Use only engine components and the palette. Don't use raw hex values outside the palette unless the user asks. Don't use stock clip-art.
- Use the same runner sections on every content slide. Keep the appendix after the closing slide's content and before "Thank you", or after it if the rules say so.
- Never invent data and present it as real. Use the case's data. If you estimate, label it "Team estimate" and show the logic in the appendix.
