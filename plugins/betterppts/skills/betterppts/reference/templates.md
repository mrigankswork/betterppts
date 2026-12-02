# Templates and palettes

A **template** sets the header, the bottom runner, the page numbers and the title-slide style. It also sets the **body skin**: how section bars, sub-bars, boxes, panels, table headers and icon circles look. This means the same `deck.js` comes out looking like Case 180, Macromania, BeCon, dot. or MarkIIT depending on the template. A **palette** sets the colours. Template and palette are independent, so any template works with any palette.

To show the templates to the user, open the previews:

```bash
open "$SKILL/previews/all-templates.jpg"
open "$SKILL/previews/<template>.jpg"
```

To regenerate the previews after changing the engine, run `node engine/tools/make-previews.js`.

With the default colour icon set (`iconSet: 'color'`), solid section bars in every template turn light (`tint2` with primary text) and icons are drawn without circles. The table below shows the line-icon skins.

## The 5 templates

| key | Modelled on | Header | Runner (footer nav) | Title slide | Page no. | Suggest for |
|---|---|---|---|---|---|---|
| `classic` | Case 180, Dalberg-style consulting decks | CAPS title in a tinted box with a primary left edge; italic subtitle to the right; rule to the logo | Text tabs with dividers; active tab bold with a ■ marker | `photoBox`: photo with colour overlay, white logo panel, team | no | Strategy, growth, profitability and ops cases; safest all-rounder |
| `policy` | Macromania, Conquonomics, Policy Knights | CAPS title; the subtitle is a full-width primary banner in white caps | Top rule; active tab bold; page number in a filled box | `splitBand`: white logo card plus a band holding the TEAM name | yes | Policy, economics, public-sector, social-impact and research-heavy cases |
| `blueprint` | BeCon, Carbon Zero | Primary vertical bar, title in sentence case, grey subtitle, full-width rule | Sentence-case tabs; active tab underlined | `halfImage`: text left, angled photo right | yes | Startup, B-plan, product, sustainability and pitch decks |
| `spotlight` | Pain & Company, dot., MarkOn | Two-tone strip on top (primary + accent), sentence-case title | Boxed active tab; page number in a box | `photoBox` | yes | Marketing, brand, consumer and GTM cases; good with bright accents |
| `chevron` | MarkIIT, Refurbin | CAPS title; the subtitle is a full-bleed banner in the mid (cyan) colour | Chevron arrows; active tab dark | `cardOnImage`: offset card over a photo | no | Process, ops, supply-chain and phased-implementation cases; marketing finals |

### Body skins

| template | `sectionBar` | `subBar` | `box` / `panel` | table header | icons in `iconList` / `iconTiles` |
|---|---|---|---|---|---|
| `classic` | Solid primary bar, centred CAPS, white number badge | Pale `tint2` strip, primary CAPS | Thin grey border / tint panel | Primary | Tint circle / ring |
| `policy` | Bigger solid primary bar | Light-blue `tint2` strip, primary CAPS | 1pt primary outline | Light `tint2`, primary text | Plain icons |
| `blueprint` | **No bar**: the whole block becomes a grey-blue card with a bold sentence-case heading | Bold primary text | White boxes, no border (on the card) | Primary | Plain / tint circle |
| `spotlight` | Solid primary bar | **Accent (yellow) strip**, dark CAPS | Primary outline | Primary | Plain icons |
| `chevron` | Mid (cyan) bar inside a **dashed mid-colour frame** around the block | Dark rounded strip | Dashed mid-colour border | Mid colour | Mid-colour circles |

`sectionBar` returns the area inside the frame or card, so the same layout code works for all skins.

Overrides:
- **Change part of a skin:** `createDeck({ skin: { bar: { frame: null }, listCircle: 'primary' } })`.
- **Force a plain bar on one block:** `s.sectionBar(r, 'X', { style: 'solid' })`, or `{ frame: false }` to keep the skin's bar without its frame.

### ASCII previews for `AskUserQuestion`

```
classic                                         policy
┌──────────────────────────────────── LOGO ┐    ┌─────────────────────────────────── LOGO ┐
│▌TITLE IN CAPS ▒▒▒▒│ subtitle ____________│    │ TITLE IN CAPS                           │
│ ███ ① SECTION BAR █  ███ ② SECTION BAR █ │    │████ SUBTITLE BANNER IN WHITE CAPS ██████│
│ ░░ pale sub-strip ░  ┌ grey box ───────┐ │    │ ████ BIG SECTION BAR ████  ┏ navy box ┓ │
│ ■ACTIVE | Tab | Tab | Tab | Tab          │    │ ▒▒ light-blue sub-strip ▒▒              │
└───────────────────────────────────────────┘    │ ─────────────────────────────────────── │
                                                 │ ACTIVE  Tab  Tab  Tab  Tab         [ 3 ]│
                                                 └─────────────────────────────────────────┘
blueprint                                        spotlight
┌───────────────────────────────────── LOGO ┐    ┌████████████████████████████▒▒▒▒▒▒ LOGO ┐
│▌Title in sentence case                    │    │ Title in sentence case                  │
│▌subtitle                                  │    │ subtitle                                │
│═══════════════════════════════════════════│    │ ███ SECTION BAR ███  ┏ navy box ┓       │
│ ░░ Bold heading ░░░░  ░░ Bold heading ░░░ │    │ ▓▓ YELLOW SUB-STRIP ▓▓                  │
│ ░░ grey-blue card ░░  ░░ [white box] ░░░░ │    │ [ACTIVE] Tab  Tab  Tab  Tab        [3]  │
│ Active   Tab   Tab   Tab   Tab         3  │    └─────────────────────────────────────────┘
│ ‾‾‾‾‾‾                                    │
└───────────────────────────────────────────┘
chevron
┌───────────────────────────────────── LOGO ┐
│ TITLE IN CAPS                             │
│▓▓▓▓▓ CYAN SUBTITLE BANNER, WHITE CAPS ▓▓▓▓│
│ ┆▓▓ CYAN BAR ▓▓┆  ┆▓▓ CYAN BAR ▓▓┆ dashed │
│ ┆ dashed boxes ┆  ┆              ┆ frames │
│ ►ACTIVE► Tab ► Tab ► Tab ► Tab ►          │
└───────────────────────────────────────────┘
```

### Overrides

| Option | Values |
|---|---|
| `createDeck({ titleStyle })` | `photoBox`, `splitBand`, `halfImage` or `cardOnImage` |
| `createDeck({ pageNumbers })` | `true` or `false` |
| `deck.titleSlide({ style })` | applies to one slide only |
| `contentSlide({ noFooter: true })` | removes the runner, e.g. for a full-bleed agenda or divider slide |

## The 8 palettes

| key | primary | mid | tint | accent | From | Use for |
|---|---|---|---|---|---|---|
| `maroon` | `#8B1A3D` | `#B8506F` | `#F5E4EA` | `#BC1823` | Case 180, MarkOn | Default; consulting, FMCG, healthcare |
| `navy` | `#0D1B44` | `#3C5278` | `#E6ECF6` | `#1B8ADA` | Macromania | Policy, economics, BFSI, govt |
| `navyGold` | `#1B2A47` | `#3C5275` | `#EEF1F6` | `#FFC20E` | Pain & Co, dot. | Marketing, consumer, bold finals decks |
| `navyGreen` | `#0F3967` | `#21538E` | `#E4EAF2` | `#7DB72F` | BeCon | Sustainability, energy, agri, ESG |
| `crimson` | `#C00000` | `#D9534F` | `#FCE8E8` | `#404040` | Policy Knights | Red brands (Airtel, Zomato-like), urgency |
| `teal` | `#0B4F5C` | `#2E7A88` | `#E5F1F3` | `#E07A1F` | Jesters & Knights | Health, social, tech |
| `cyan` | `#1F4E78` | `#2FA8C9` | `#E6F5FA` | `#F5A623` | MarkIIT | Tech, logistics, product, marketing |
| `forest` | `#1E5631` | `#4F8A5B` | `#EAF3E5` | `#8DC63F` | 180DC | Rural, agri, climate, CSR |

### Custom brand colours

| Input | Effect |
|---|---|
| `palette: '#0B5ED7'` | Builds the whole palette (dark, mid, tints) from one brand colour |
| `palette: { primary: '#0B5ED7', accent: '#FF8A00' }` | Brand colour plus your own accent |

Light accents such as yellow automatically switch text highlights (`++text++`) to the primary colour so they stay readable.

### How to pick 3 to offer

1. If the client brand is known, offer a custom palette from the brand hex (Recommended). Add the 2 closest presets.
2. Otherwise, match the theme. Use the "Use for" column above.
3. Always include one safe option: `maroon` or `navy`.

## Fonts

| Choice | `font` option | Notes |
|---|---|---|
| Open Sans 12 (default) | `{ face: 'Open Sans', size: 12 }` | House style. It's installed in the user's PowerPoint (cloud font), and the PDF embeds it |
| Calibri 12 | `{ face: 'Calibri', size: 12 }` | Narrower, so it fits about 13% more text |
| Arial 11 | `{ face: 'Arial', size: 11 }` | Safe everywhere |
| IBM Plex Sans Condensed 12 | `{ face: 'IBM Plex Sans Condensed', size: 12 }` | Densest. Check that PowerPoint has it; if the render shows a substitute font, switch |
| Montserrat headings | `{ face: 'Open Sans', head: 'Montserrat', size: 12 }` | Bolder titles |

The `size` is the body size. Every other size is derived from it:

| Element | Size |
|---|---|
| title | size + 10 |
| section bar | size |
| small text | size − 1.5 |
| captions | size − 3 (8 at least) |
| KPI numbers | size + 9 |
