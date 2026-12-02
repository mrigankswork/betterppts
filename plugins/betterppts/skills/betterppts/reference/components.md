# Engine API: casekit

```js
const ck = require('<SKILL>/engine/lib/casekit');
const { R, cols, rows, take, takeBottom, grid, inset, W, H } = ck;   // W=13.333, H=7.5 (inches)
```

All positions are in **inches** on a 13.333 × 7.5 slide.

**Don't hard-code a look.** Leave `style`, `border`, `fill` and `circle` unset unless you need an exception, so the template's skin decides. That is what keeps classic, policy, blueprint, spotlight and chevron decks looking like their source decks.

A rect is `{x, y, w, h}`. Layout helpers return rects. Components draw into a rect and usually return a rect: the space below for `sectionBar`, the inner area for `panel`.

Text arguments accept **markup** everywhere:

| Markup | Result |
|---|---|
| `**bold**` | bold |
| `==key phrase==` | bold in the primary colour (the "coloured keyword" look) |
| `++phrase++` | bold in the accent colour |
| `__italic__` | italic |
| `\n` | new paragraph |

Arrays of strings become paragraphs. An item can also be an object `{text, bold, color, size, level, bullet}`.

## Deck

```js
const deck = ck.createDeck({
  template: 'classic' | 'policy' | 'blueprint' | 'spotlight' | 'chevron',
  palette: 'maroon' | 'navy' | 'navyGold' | 'navyGreen' | 'crimson' | 'teal' | 'cyan' | 'forest' | '#HEX' | { primary, accent },
  font: { face: 'Open Sans', size: 12, head: 'Open Sans' },
  sections: ['Market', 'Diagnosis', 'Solution', 'Roadmap', 'Impact'],   // runner tabs (4-7 short labels)
  logo: '/abs/client-logo.png',      // top-right on every content slide (null = none)
  pageNumbers, titleStyle,           // override template defaults
  iconSet: 'color',                  // default: bundled multicolour icons, drawn bare; 'line' = recoloured UIcons
  iconMap: { name: '/abs/icon.png' },// extra or replacement icons for this deck
  cacheDir,                          // icon cache, default ./.cache/icons
  title, author,
});
deck.titleSlide({ event, subtitle, team, members: [{ name, photo, detail }], logos: [paths], background, icon, style });
const s = deck.contentSlide({ title, subtitle, section, source, logo, noFooter, sections });
deck.closingSlide({ closingText: 'THANK YOU' });   // reuses the title info
const b = deck.blankSlide();                        // nothing drawn
await deck.save('/abs/out.pptx');                   // renders icons, writes the theme, prints warnings
```

`deck.ctx.pal` holds the resolved palette. Use its keys as colours in custom drawing:

| Group | Keys |
|---|---|
| Brand | `primary`, `dark`, `mid`, `tint2`, `tint`, `accent`, `onPrimary`, `onAccent` |
| Neutrals | `text`, `grey`, `light`, `line`, `faint` |
| Status | `good`, `warn`, `bad` |
| Charts | `series` (array) |

`deck.ctx.fs` holds the sizes: `title`, `subtitle`, `bar`, `body`, `small`, `caption`, `tiny`, `kpi`, `big`.

`s.area` is the free content rect: below the header, above the runner, and above the source line when there is one. It is about 12.8 × 5.7 in. **Lay everything out inside `s.area`.**

## Layout helpers

| Call | Returns |
|---|---|
| `cols(r, 3)` / `cols(r, [2,1,1], gap=0.15)` | Columns, by count or by weights |
| `rows(r, 2)` / `rows(r, [1,2], gap=0.12)` | Rows |
| `take(r, h, gap)` | `[top strip of height h, rest]` |
| `takeBottom(r, h, gap)` | `[rest, bottom strip of height h]` |
| `grid(r, nc, nr, gx, gy)` | A flat array of cells, row-major |
| `inset(r, dx, dy)` | `r` shrunk by `dx` and `dy` on every side |
| `R(x, y, w, h)` | A literal rect |

## Slide primitives

`s.text(r, content, o)` draws text.
- Options: `size`, `bold`, `italic`, `color`, `align`, `valign`, `fill`, `line`, `radius`, `margin` (pt, or `[l,r,b,t]`), `bullet`, `paraSpaceAfter`, `caps`, `font`, `lineSpacing`, `rotate`, `hyperlink`, `charSpacing`.
- It **shrinks to fit** down to `min` (default size − 2.5) and warns when the text still overflows. Pass `fit: false` to keep the size fixed.

`s.rect(r, {fill, line, lineW, dash, radius, transparency, shadow})` draws a rectangle.

`s.shape(kind, r, o)` draws a preset shape. Useful kinds: `ellipse`, `roundRect`, `chevron`, `homePlate`, `rightArrow`, `trapezoid`, `triangle`, `rtTriangle`, `pie`, `blockArc`, `donut`, `plus`, `star5`.

`s.line(x1, y1, x2, y2, {color, w, dash, arrow, startArrow})` draws a line.

`s.image(r, file, {fit: 'contain'|'cover'|'stretch', align, valign, circle, transparency, link})`
- Returns the placed rect.
- A missing file draws a grey placeholder and a warning.

`s.icon(ref, r, {color, circle: fillHex, ring: lineHex, pad})` draws an icon.
- `ref` is a UIcon name (`'rocket'`, regular rounded), a styled name (`'sr:rocket'`; styles `rr rs sr ss br bs tr ts`), or a PNG path (e.g. a colourful Flaticon icon).

`s.notes(text)` adds speaker notes. `s.measureW(str, size, bold)` and `s.measureH(content, w, size)` measure text.

## Components (methods on `s`)

### Structure and text

| Call | What it draws |
|---|---|
| `sectionBar(r, label, {num, icon, h, align, size, caps, style, frame})` | The header of a block, styled by the template skin: a bar, a card heading (blueprint), or a bar inside a dashed frame (chevron). **Pass the whole block rect `r`; it returns the content rect below the header** (inside the card or frame). `num` adds a number badge. `style` (`solid`, `tint`, `dark`, `accent`, `outline`, `text`, `mid`) forces a plain bar and ignores the skin. `frame: false` drops the card or frame |
| `subBar(r, label, {h, size, caps, align, style})` | A sub-heading strip inside a block, styled by the skin (pale, light-blue, yellow, dark-rounded or bold text). Returns the rect below it. Use it for pillar taglines and "What we'll do?" rows |
| `panel(r, {fill: 'tint'\|'white'\|'none'\|hex, border, dash, radius, shadow, pad})` | A background box. Defaults come from the skin. Returns the inner rect |
| `box(r, content, {fill, border: true\|'primary'\|'accent'\|'mid'\|hex\|false, dash, align, valign, size})` | A bordered text box, the workhorse of dense slides. Its border and fill default to the skin (grey, navy, dashed cyan, or white-on-card) |
| `bullets(r, items, {size, color, bullet: 'num', paraSpaceAfter})` | A bulleted list (numbered with `bullet: 'num'`). Items can be nested with `{text, level: 1}` |
| `label(r, text, o)` | A small bold primary label |
| `note(r, text, o)` | A grey italic note |
| `callout(r, text, {style: 'accent'\|'primary'\|'tint'\|'dark'\|hex, icon, radius, bold, italic, align})` | A highlighted takeaway strip, often the "so what" at the bottom of a slide |
| `quote(r, text, o)` | A big quote mark plus italic text (customer voice, pillar tagline) |
| `badge(x, y, d, n, o)` | A numbered circle |

### Numbers

| Call | What it draws |
|---|---|
| `kpiStrip(r, [{value, label, icon}], {dividers, boxed, valueColor, valueSize})` | A row of big numbers. Top-of-slide strip about 0.75 in high |
| `statCard(r, {value, label, icon}, o)` | One big number in a card |
| `statRow(r, [{value, label, icon}], o)` | A row of icon cards; prefer it to `kpiStrip` for headline numbers |
| `donutStat(r, 0.55, 'label', {color, track})` | A native doughnut with a % in the centre |
| `progressBars(r, [{label, value: 0-1, display}], o)` | Horizontal bars with values |
| `chart(r, {type, labels, series: [{name, values}], title, showValues, legend, legendPos, format, valFormat, colors, hideAxis, showPercent})` | A native chart. `type`: `bar`, `column`, `stacked`, `line`, `pie`, `doughnut`, `area`. Use `format: '0%'` or `'₹#,##0'` for values |

### Icons and lists

| Call | What it draws |
|---|---|
| `iconList(r, [{icon, title, text}], {cols, circle: 'tint'\|'primary'\|'mid'\|'ring'\|false, iconSize, rowH, gap, size})` (default circle from the skin) | Rows of icon + **title** + text. `rowH` packs the rows and centres them vertically |
| `iconTiles(r, [{icon, label, text}], {circle: 'primary'\|'tint'\|'ring'\|false, iconSize, valign})` | Horizontal tiles with the icon on top, centred. KPI and benefit rows |
| `cards(r, [{icon, title, text}], {fill})` | Dark cards with the icon breaking the top edge (BeCon "why" slide) |
| `legend(r, [{label, color}], {dir: 'col'\|'row', size, box})` | A colour key for maps and charts |

### Tables and ratings

| Call | What it draws |
|---|---|
| `table(r, {header, rows, colW, align, highlight: [rowIdx], firstColBold, zebra, size, headerFill})` | A native table. Cells take markup |
| `assessment(r, {criteria: [{name, type, separate}], rows: [{name, values, highlight}], groupLabel, rowHeader}, {nameW, headerH})` | An options-vs-criteria matrix (Case 180 style). Criterion `type`s: `bars` (0-5 rising blocks), `dots` (0-5), `harvey` (0-1), `gauge` (0-1), `level` ('High'/'Medium'/'Low'), `check` (bool), `number`, `text`. `separate: true` splits the last column off as "Overall" |
| `riskTable(r, [{risk, icon, mitigation, impact: 1-5}], {headers, colW})` | Risk, icon, mitigation and a degree-of-impact dot rating |
| `ratingDots(r, value, max)`, `harvey(r, frac)`, `meter(r, value, max)`, `gauge(r, v)` | Single rating glyphs |

### Plans and processes

| Call | What it draws |
|---|---|
| `roadmap(r, {periods, sub: 3, items: [{label, start, end, ongoing, color}], phases, leftLabel}, {labelW})` | A Gantt chart. `start` and `end` are in period units (`0.33` = one sub-period). By default a bar continues as an arrow to the end; `ongoing: false` stops it |
| `timeline(r, [{date, title, text, icon}], {fullHeight})` | Milestones on a line, with cards below |
| `strip(r, [{title, text, icon}], {stack, size, titleSize, hh, colors})` | A compact multicolour chevron process with icons. The default way to add a flow in a 1–1.3 in band; `stack: true` puts the icon above the text |
| `chevrons(r, [{title, text: string\|[bullets]}], {headerH})` | Chevron headers plus body boxes (phases, budget per phase) |
| `flow(r, [{title, text, icon}])` | Boxes joined by arrows |
| `funnel(r, [{label, text}], {funnelW})` | A marketing or conversion funnel with descriptions on the right |

### Decision diagrams

Templates for policy, legal, regulatory, go/no-go and screening slides. Working example: `examples/diagram-templates.js`.

| Call | What it draws | Needs about |
|---|---|---|
| `gateTest(r, {entry, gates: [{id, text, fail}], failLabel, noLabel, pass, size})` | **Sequential gating test**: entry box → 3–5 gate cards (alternating light and dark, ID badge on top) → pass tick, with a "NO" drop from each gate to a red end box | 8 × 2.5 in |
| `conditionChain(r, [{id, title, text}], {size})` | **Conditions that all apply**: 4–6 badged cards joined by arrows. Usually sits under `gateTest` as "Gate B" | 8 × 1.8 in |
| `tierTable(r, {tiers: [{name, action, status, description, examples: [{icon, label}], treatment: [..]}], header, colW, size})` | **Tiered application**: green, amber and red tiers with a verdict symbol, icon examples and treatment | 5 × 4.5 in, 3 tiers |
| `testSteps(r, {steps: [{title, status, label, text}], verdict, size})` | **Four-step (N-step) test**: one row per limb with a coloured ✕ / ! / ✓ tab, plus an optional downward "failure is decisive" arrow | 6.5 × 3.5 in, 4 steps |

`status` is `'fail'`, `'caution'` or `'pass'` (`'stop'` and `'go'` also work). `label` replaces the default FAILS / CONTESTED / PASSES.

Keep gate text under about 14 words and condition text under 8. The test's conclusions must come from the case; label them as the team's assessment.

### Frameworks

| Call | What it draws |
|---|---|
| `issueTree(r, {root, branches: [{title, items}]}, {colW})` | Root, then branches, then bullet boxes |
| `matrix2x2(r, {x: {label, low, high}, y: {...}, quadrants: [TL, TR, BL, BR], points: [{label, x, y, highlight}]})` | A positioning or prioritisation matrix. A quadrant can be a string or `{title, text, icon}`. `x` and `y` run 0-1 |
| `heatmap(r, {n: 5, points: [{n, x, y}], xLabel, yLabel})` | A likelihood × impact risk grid |
| `tamSamSom(r, {tam: {value, note}, sam, som})` | Nested circles plus callouts |
| `persona(r, {name, meta: [], photo, icon, quote, pains: [], needs: []})` | A customer persona card |
| `sdgTiles(r, [3, 8, 11], {cols})` | Official-colour SDG tiles |
| `links(r, [{text, url}])` | A hyperlinked source list (appendix) |

## Slide recipes from the example decks

Combine these freely. Each block gets a `sectionBar` with an `icon`. Gaps are 0.07–0.18 in. Every content slide also carries a diagram: the usual pattern is three columns of blocks over a full-width `strip` band (`takeBottom(s.area, 1.2)`).

| Slide | Layout |
|---|---|
| **Executive summary** | `cols(area,[1,1,1])`. Each column: `sectionBar(num)` for Problem, Insight and Solution, then `box` bullets with ==key numbers==. A bottom `callout` holds the one-line answer. Alternative: 3–4 rows of `iconList` |
| **Market dashboard** | `take(area, 0.78)`: `kpiStrip` on top, then 3 columns below: `chart` + `progressBars`, map + `legend`, `table` |
| **Problem diagnosis** | `issueTree` on the left (1.2 weight), with a `box` of root causes plus `callout` on the right. Or a `table` of pain points × stakeholders |
| **Customer insight** | `persona` + survey `chart` (doughnut/bar) + `quote`s |
| **Competitor benchmarking** | `table` with ✓/✗ or harvey columns via `assessment` (criteria type `check` or `harvey`), plus `matrix2x2` positioning |
| **Framework / solution overview** | A named acronym framework. Use `cols(area, n)` per pillar: `sectionBar(num)`, `quote` tagline, a tinted `panel` with `iconList(rowH)`, and an impact `box` at the bottom (the PLAY slide in the sample) |
| **Initiative deep-dive** | Left: `iconList` of what/how. Right: mockup image or `flow`. Bottom: `kpiStrip` of targets |
| **Prioritisation** | `assessment` (feasibility bars, impact level, time text, risk harvey, overall gauge), or `matrix2x2` impact × effort |
| **GTM / marketing** | `funnel` + `chevrons` (phase activities) + channel `table` with budget split `chart` (doughnut) |
| **Implementation** | `roadmap` Gantt (top, about 60%) + `chevrons` phases with budget (bottom) |
| **Financials** | `chart` column revenue/EBITDA + `table` P&L or unit economics + `donutStat`s, then `kpiStrip` (break-even, IRR, payback). `tamSamSom` for sizing |
| **Risks** | `riskTable` (left, 1.7 weight) + `heatmap` (right) |
| **Impact / KPIs** | `iconTiles` of KPIs (top) + `timeline` milestones + `sdgTiles` |
| **Policy / decision framework** | Top: a "before authorisation" band of prerequisites (`iconList` ×4). Left 1.55: `gateTest` over `conditionChain`. Right 1: `tierTable` (slide A in `examples/diagram-templates.js`) |
| **Legal or feasibility test** | Left 1.35: `testSteps` with a verdict arrow. Right: key issues `iconList`. Bottom: precedent `strip` (slide B in the same file) |
| **Appendix** | Assumptions `table` (zebra) + calculation tables + `links` to sources and the Excel model + icon/map credits |

Custom visuals are allowed and encouraged when a component doesn't fit, such as a hub-and-spoke ecosystem, a journey map or a mockup frame. Build them from `rect`, `shape`, `line`, `text` and `icon`, using palette colours only.
