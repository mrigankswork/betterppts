# betterppts

A Claude Code skill that builds case-competition decks (.pptx and PDF).

## Requirements
- Claude Code
- Node.js 18 or later
- macOS with Microsoft PowerPoint for rendering and PDF export. On other systems it builds the .pptx only.
- `pdftoppm` (`brew install poppler`) for slide previews

## Install
In Claude Code:

```
/plugin marketplace add mrigankswork/betterppts
/plugin install betterppts@betterppts
```

Then ask: "make a case comp deck for this case" and attach the brief.

On first use Claude asks before installing the Node packages and downloading the icons.

## Credits and licences
- Icons: Hilmy Abiyyu A. on Flaticon, downloaded by each user and not included here. Credit them in your deck.
- Line icons: Flaticon UIcons (npm package).
- Map boundaries: see `engine/assets/maps/SOURCE.md`.
- Font: Open Sans (SIL Open Font License).
