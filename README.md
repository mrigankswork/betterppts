# betterppts 

A Claude Code skill that builds case-competition decks (.pptx and PDF). Make better ppts :)

## Requirements
- Claude Code
- Node.js 18 or later
- Desktop Microsoft PowerPoint on macOS or Windows for rendering and PDF export. On other systems it builds the .pptx only.
- macOS only: `pdftoppm` (`brew install poppler`) for slide previews
- Windows support is new and has not yet been tested on a Windows computer. Please report problems.

## Install
In Claude Code:

```
/plugin marketplace add mrigankswork/betterppts
/plugin install betterppts@betterppts
```

Then ask: "make a case comp deck for this case" and attach the brief.

On first use Claude asks before installing the Node packages. The colour icons are included.

## Rights
Copyright 2026 mrigankswork. All rights reserved. See `LICENSE`.

## Credits and licences
- Colour icons: an original set of 130 drawings included with the skill (see `LICENSE`).
- Optional: if you want other icons, Claude can fetch Flaticon ones for your own deck after you approve the list. Flaticon's licence applies to them.
- Line icons: Flaticon UIcons (npm package).
- Map boundaries: see `engine/assets/maps/SOURCE.md`.
- Font: Open Sans (SIL Open Font License).
