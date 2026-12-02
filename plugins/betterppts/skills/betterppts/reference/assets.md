# Assets: icons, India maps, logos, photos

Put every asset for a case in `<case>/assets/` and reference it with absolute paths, e.g. `A('x.png')` in `deck.js`. Record credits on the appendix slide.

## Icons

### 0. Default: the bundled colour set (offline)

`engine/assets/icons-color/` holds an original set of multicolour, navy-outline icons (130 drawings, 170+ names: business, money, people, law, places, transport, nature, tech, health, office). `map.json` maps names such as `users-alt`, `lock`, `gavel` or `indian-rupee-sign` to files, so the usual `s.icon('lock', r)` and `icon:` options pick them up. This is `createDeck({ iconSet: 'color' })`, the default.

- Drawn bare: discs and rings are ignored. Section bars turn light so the outlines stay visible.
- A name outside the set prints a warning and falls back to a line icon. Fix it.
- **Adding an icon:** draw it in `engine/tools/make-icons.js` with the same outline, fills and one shade, add any aliases there, then run `node "$SKILL/engine/tools/make-icons.js"`. Render and look at it before using it.
- For one deck only: `createDeck({ iconMap: { 'factory': A('icons/factory.png') } })`.
- `deck.iconCredit()` gives the appendix line.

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

### 2. Extra or specific icons from Flaticon (only with the user's approval)

The bundled set (130 drawings, 170+ names) comes first. Offer Flaticon only when the user wants **more icons, a specific icon or a specific style**, or a concept truly isn't covered and they'd rather not have it drawn.

1. **Find candidates** on flaticon.com in the browser (`https://www.flaticon.com/search?word=<term>&type=standard&color=lineal-color`). Pick one artist or pack, ideally navy-outline lineal colour so they sit well beside the bundled set.
2. **Check without downloading:** `node "$SKILL/engine/tools/flaticon-fetch.js" --check <id or icon URL> ...`
3. **Ask the user** and wait for a clear yes. State each icon (name and id), the source (`cdn-icons-png.flaticon.com`), the total size, where it will be saved, and that Flaticon's licence applies (free use needs attribution). A yes covers only that list; ask again for more.
4. **Download into the case folder:** `node "$SKILL/engine/tools/flaticon-fetch.js" <ids> --out <case>/assets/icons`. Never save them inside the skill or commit them to a public repository.
5. **Use them:** `createDeck({ iconMap: { 'drone': A('icons/drone-123456.png') } })`, or pass the file path to `s.icon`.
6. **Credit:** add each author and the icon page to the appendix links.

If the user says no, draw the icon (section 0) or use the closest bundled one.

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
