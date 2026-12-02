# Assets: icons, India maps, logos, photos

Put every asset for a case in `<case>/assets/` and reference it with absolute paths, e.g. `A('x.png')` in `deck.js`. Record credits on the appendix slide.

## Icons

### 0. Default: the bundled colour set (offline)

`engine/assets/icons-color/map.json` lists multicolour, navy-outline icons by **Hilmy Abiyyu A.** (Flaticon); `engine/tools/setup-icons.js` downloads them into `~/.cache/betterppts/icons`. The map links names such as `users-alt`, `lock`, `gavel` or `wallet` to files, so the usual `s.icon('lock', r)` and `icon:` options pick them up. This is `createDeck({ iconSet: 'color' })`, the default.

- Drawn bare: discs and rings are ignored. Section bars turn light so the outlines stay visible.
- A name outside the set prints a warning and falls back to a line icon. Fix it.
- Some concepts use stand-ins: briefcase with cap (`graduation-cap`), people hierarchy (`handshake`), wallet (`indian-rupee-sign`), calendar (`time-fast`).
- **Adding an icon:** find one by the same artist with Lineal Color style (`https://www.flaticon.com/search?word=<term>&author_id=1211&type=standard&color=lineal-color`, then check the author name on each result). Ask the user before downloading. Then run `node "$SKILL/engine/tools/flaticon-fetch.js" <id> --name icon --out ~/.cache/betterppts/icons` and add `"<name>": <id>` to `map.json`.
- For one deck only: `createDeck({ iconMap: { 'truck-side': A('icons/truck.png') } })`.
- Attribution is required: add `deck.iconCredit()` to the appendix links.

### 1. Line icons: Flaticon UIcons (`iconSet: 'line'`, recoloured automatically)

The engine ships Flaticon's free **UIcons** set, the same family flaticon.com serves:
- about 4,000 names
- 8 styles: `rr` regular-rounded (default line), `rs` regular-straight, `sr`/`ss` solid, `br`/`bs` bold, `tr`/`ts` thin

The engine renders them in the palette colour at build time.

```bash
node "$SKILL/engine/tools/icons.js" search rupee money          # names ranked by matches
node "$SKILL/engine/tools/icons.js" search truck --style sr
node "$SKILL/engine/tools/icons.js" sheet rocket users-alt sr:bullseye --color 8B1A3D --out /tmp/x.png   # preview, then Read the PNG
```

In code, call `s.icon('users-alt', r, {...})` or `s.icon('sr:bullseye', r)`. Components that take `icon:` accept the same names.

**Rules:**
- Use one style per deck. `rr` line icons are the default; use solid `sr` for white-on-circle icons if the user picked "solid".
- Check unfamiliar names with `search`. An unknown name produces a build warning and no icon.

**Useful names** (`rr` style):

| Theme | Names |
|---|---|
| People and segments | `users-alt`, `user`, `employee-man`, `family`, `student`, `doctor`, `tractor` |
| Money | `indian-rupee-sign`, `money`, `wallet`, `piggy-bank`, `coins`, `hand-holding-usd`, `chart-line-up`, `chart-pie` |
| Market | `shop`, `store-alt`, `shopping-cart`, `box`, `truck-side`, `warehouse-alt`, `globe`, `marker`, `map` |
| Strategy | `bullseye`, `rocket`, `bulb`, `puzzle`, `handshake`, `shield-check`, `trophy`, `medal`, `flag` |
| Digital | `mobile-notch`, `laptop`, `cloud`, `database`, `wifi`, `robot`, `qrcode` |
| Comms | `megaphone`, `comment-alt`, `video-camera-alt`, `share`, `heart`, `star` |
| Ops / time | `calendar`, `time-fast`, `settings`, `tools`, `refresh`, `checkbox`, `clipboard-list` |
| Sustainability | `leaf`, `recycle`, `water`, `sun`, `wind`, `bolt` |
| Gov / social | `bank`, `building`, `school`, `hospital`, `scale`, `document` |

### 2. Colourful icons from flaticon.com (through Chrome)

Use these when the user wants full-colour, illustrated icons, or for stakeholder maps and mockups.
- Flaticon blocks scripted search with a 403, so **search in the user's Chrome**. Load the `claude-in-chrome` skill, then use its browser tools.
- Open `https://www.flaticon.com/search?word=<term>` (add `&type=standard` for colour icons, or filter by style). Pick icons from **one style pack** so they match, and note each icon's page URL.
- Download them from the public CDN, which needs no login:

  ```bash
  node "$SKILL/engine/tools/flaticon-fetch.js" https://www.flaticon.com/free-icon/user_3135715 2304226 --out <case>/assets/icons
  ```

  The tool takes icon page URLs or numeric IDs and saves 512px PNGs named `<slug>-<id>.png`. It prints a credit line for each icon.
- Use them as `s.icon('/abs/path/user-3135715.png', r)`. File icons keep their own colours; `color` is ignored.
- **Attribution is required** by Flaticon's free licence. Add "Icons: Flaticon (flaticon.com)" plus the authors if known to the appendix sources (`s.links`).

## India maps: mapchart.net (the user's standard)

The example decks use mapchart.net's **India** map: states shaded by group, white borders, and a legend.

### Steps

1. **Write the spec** as `<case>/assets/map.json`:

   ```json
   { "groups": [
       { "label": "Phase 1: metros",    "color": "#8B1A3D", "states": ["Maharashtra", "Karnataka", "Delhi"] },
       { "label": "Phase 2: expansion", "color": "#B8506F", "states": ["Tamil Nadu", "Telangana", "Gujarat"] } ],
     "default": "#D9D9D9", "borders": "#FFFFFF", "legend": true, "title": "" }
   ```

   - Use **palette colours**: `primary`, `mid`, `tint2` (see `reference/templates.md`). For a ranked heat scale, use 3–5 steps from dark to tint.
   - State names: all 28 states and 8 UTs. Aliases such as `J&K`, `Orissa`, `UP`, `MP`, `TN`, `WB` and `Pondicherry` also work. J&K and Ladakh automatically include their official-boundary areas.
   - Set `"legend": false` when the map will be small (under about 4 in wide). Then draw the key on the slide with `s.legend(r, [{label, color}])`, because a small map's legend is unreadable.

2. **Generate the config and the loader:**

   ```bash
   node "$SKILL/engine/tools/mapchart-config.js" <case>/assets/map.json --out <case>/assets/mapchartSave__india__map.txt --js
   ```

   This writes the mapchart save file (`.txt`) and `mapchartSave__india__map.load.js`.

3. **Load it in Chrome.** Use the `claude-in-chrome` skill and its tools.
   - Open `https://www.mapchart.net/india.html` and wait for the map to load.
   - Run the contents of the `.load.js` file with the browser's JavaScript tool. It fills the Save/Load textarea (`#upload-config-textarea`) and clicks `#upload-config`, and it returns `config loaded`.
   - Take a screenshot to confirm the states are coloured.
   - Manual fallback: **Save/Load map** → **Upload configuration** → choose the `.txt` file, or drag the `.txt` onto the page.

4. **Download the image.**
   - Optionally set the image width to about 2000px in the download options for a crisp result.
   - Click **Download Map** (`#download`).
   - The PNG lands in `~/Downloads`. Move it into the case:

     ```bash
     mv "$(ls -t ~/Downloads/*.png | head -1)" <case>/assets/india-map.png
     ```

   - Read the PNG to check it.

5. **Place it** with `s.image(r, A('india-map.png'))`. It is fit inside `r` automatically, so give it a tall rect: India is roughly square. Credit "Map: mapchart.net" in the appendix.

### Offline fallback (no Chrome, or mapchart is down)

```bash
node "$SKILL/engine/tools/india-map.js" <case>/assets/map.json --out <case>/assets/india-map.png [--width 1600]
```

- Same spec and same look, drawn from DataMeet-derived boundaries (MIT; see `engine/assets/maps/SOURCE.md`).
- Supports `"labels": {"Maharashtra": "32%"}` to print values on states.
- Tell the user it was rendered locally instead of on mapchart.

## Logos

Logo slots:
- **client logo**: the `logo` option, top-right of every content slide
- **title-slide logos row**: college, competition, client

Sources, in order:
1. Files the user gave.
2. The organisation's official site or press kit. Download the PNG or SVG; convert an SVG with sharp:

   ```bash
   node -e "require('$SKILL/engine/node_modules/sharp')('in.svg').resize({width:800}).png().toFile('out.png')"
   ```

3. Wikimedia Commons.

Prefer logos with a transparent background. If a logo has a white box, it is fine on white slides, but it shows on the title overlay. In that case, put the logos in the white logo panel; all title styles have one.

## Photos

- Use photos on the **title and closing backgrounds** and on **two or so content slides** (`await deck.photo(s, rect, file)` crops to the box), plus member photos (square crops, shown in circles).
- Ask before downloading, listing file names, source and size. Credit photographers in the appendix.
- Ask the user for member photos. Otherwise the slide shows names only.
- For a background, use a relevant, high-resolution, free-licence image (Unsplash or Pexels), or a photo the user provides. The templates add the colour overlay themselves.
- Never use people's photos without the user supplying them.
