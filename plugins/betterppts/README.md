# betterppts

betterppts is a Claude skill that builds dense case-competition and consulting-style PowerPoint decks. Claude reads your brief, asks about colours, font, template and slide count, proposes custom design and diagram plans for your case, then writes the `.pptx`, checks it by rendering it, and exports a PDF.

## Install
```
/plugin install betterppts --marketplace mrigankswork/betterppts
```
On Claude Code older than 2.1.275, use `/plugin marketplace add mrigankswork/betterppts`, then `/plugin install betterppts@betterppts`.

## Example prompts
1. "Make a case comp deck for the attached brief. The limit is 8 slides."
2. "/betterppts Propose three design plans for this policy case, then build the one I pick."
3. "Build a market-entry deck for this case with a sequential gate test and a tiered application slide."

To try it without a real case, ask: "Make a 3-slide sample deck about a fictional campus café that wants to double sales."

## Requirements
- Claude Code and Node.js 18 or later
- Desktop Microsoft PowerPoint on macOS or Windows for rendering and PDF export
- macOS only: `pdftoppm` (`brew install poppler`)

Windows support has not yet been tested on a Windows computer.

## What it runs, fetches and writes
| Action | When | Where it goes |
|---|---|---|
| `npm install` of the packages in `engine/package.json` | First use, after asking you | The npm registry |
| Optional extra icons from Flaticon (`cdn-icons-png.flaticon.com`) | Only if you want them and approve the list | Your case folder |
| Web research, logo or photo downloads, and the optional map from mapchart.net | While building your deck; downloads need your approval | Your case folder |
| Automating Microsoft PowerPoint (AppleScript on macOS, PowerShell on Windows) | Rendering | Opens your generated deck and exports PDF and images |
| Writing deck files, a `.cache` folder and a `.render` folder | Building and rendering | Your case folder and the skill folder |

It has no telemetry, no server of its own and needs no account or API key. See [PRIVACY.md](PRIVACY.md).

## Troubleshooting
- **PowerPoint export fails:** switch to PowerPoint, answer any open dialog (grant file access on macOS), and run again.
- **A "no colour icon" warning:** use a name from `engine/assets/icons-color/map.json`, or ask Claude to draw a matching icon.
- **Module not found:** run `npm install` in the skill's `engine` folder.
- **Anything else:** open an issue at https://github.com/mrigankswork/betterppts/issues

## Accuracy
Check every figure, source and legal statement before you submit a deck. Estimates and assumptions are yours to defend.

## Credits and rights
Colour icons: an original set included with the skill. Any optional Flaticon icons stay under Flaticon's licence and need credit. Line icons: Flaticon UIcons. Map boundaries: see `skills/betterppts/engine/assets/maps/SOURCE.md`. Font: Open Sans (SIL Open Font License). Copyright 2026 mrigankswork; see `LICENSE`.
