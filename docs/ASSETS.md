# Assets

Images and sounds used by the game, where they came from, and what credit they need.

## Landmark illustrations

Original drawings made for this project, so no licence or credit is needed. One landmark per area the riddles may use (locations are kept at area level, see `CONTEXT.md`).

| File (under `site/assets/landmarks/`) | Landmark |
|---|---|
| `budapest-orszaghaz.svg` | Budapest, Parliament (Országház) |
| `london-big-ben.svg` | London, Elizabeth Tower (Big Ben) |
| `texas-alamo.svg` | Texas, the Alamo (San Antonio) |

- **Style:** bold silhouettes in the site's text colour (`#e8edf7`) on a transparent background, with details cut out as holes, so they stay readable on a phone. Each one uses the same 400 × 400 `viewBox` and stands on the same ground line, so they line up side by side at one scale.
- **Clock:** the Big Ben clock face is empty apart from the hour marks, so a scene can draw hands on top of it.
- **Player-facing text:** each file has a Hungarian `<title>` and `aria-label` (for example "Budapest, Országház"). These are only read when the SVG is inlined: shown with `<img>`, a drawing needs its own Hungarian `alt` text, which scenes set from scene data.
- **Colour:** the fill is fixed, so as `<img>` they only suit the dark theme. When a scene needs another colour (for example a highlighted or dimmed landmark), use the file as a CSS `mask-image` over any `background-color` instead.
- **Readable files:** these drawings ship unencrypted, so they must stay generic. Any image that is personal or gives away an answer is embedded in the encrypted stage content instead (see `SECURITY.md`).
- **Replacing later:** real photos can replace these. Photos from Wikimedia Commons usually need an author and licence credit shown in the game; record them in this file.
