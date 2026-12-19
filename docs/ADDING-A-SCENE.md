# Adding a scene

How the game source is organised, how to add a riddle, and how to build and test it. The security design behind it is in `SECURITY.md`.

## Files

| Path | What it holds | Deployed |
|---|---|---|
| `scenes/game.json` | The whole story: every stage, screen, riddle, hint and accepted answer | No |
| `scenes/access-codes.json` | The test access code (and the final one from 22 Dec) | No |
| `scenes/art/` | Pictures that get embedded, encrypted, into the game file | No |
| `scenes/starmap.json` | Star data and syllables for the star map riddle | No |
| `tools/build.mjs` | Encrypts `scenes/` into `site/game.json` and plays it through | No |
| `tools/new-code.mjs` | Generates an access code | No |
| `tools/starmap.mjs` | Draws `scenes/art/starmap.svg` from `scenes/starmap.json` | No |
| `site/game.json` | The encrypted game file (build output, committed) | Yes |
| `site/js/strings.js` | Hungarian engine labels (buttons, errors), the only readable player text | Yes |

## Game source format

`scenes/game.json` holds `iterations` (PBKDF2 cost, see `SECURITY.md`) and a list of `stages`, played in order:

- **Every stage except the last** ends with exactly one riddle screen and lists its accepted `answers`. Solving it opens the next stage.
- **The last stage** is the ending: no riddle.
- `name` is for authors only. In the game file, stages are numbered `s1`, `s2`, … so names never ship.

Each stage has `screens`, shown one at a time with Back and Next buttons. Screen types:

| `type` | Fields |
|---|---|
| `story` | `title`, `text` (list of short paragraphs), optional `images` (row of pictures), `image` (one picture), `art` (`"signal"`: the built-in pulsing star), `button` (Next button label) |
| `riddle` | `title`, `text`, optional `image`, `hints` (list, revealed one at a time), `prompt` (label of the answer field) |
| `message` | `title`, `text`, `signature`, `footer`: the personal message at the end |

Pictures are either `{ "src": "assets/…", "alt": "…" }` for a generic public file in `site/`, or `{ "file": "art/….svg", "alt": "…" }` for an SVG in `scenes/` that gets embedded in the encrypted content. Anything personal, or anything that gives a clue away, must use `file`.

### Tappable pictures

In an embedded SVG, any element with `data-dot="<id>"`, `data-x` and `data-y` (its centre) can be tapped. The engine draws a line through tapped elements in order (in a `<g class="trail-layer">` if the SVG has one), adds the class `on` to them, and saves the marks. Give each a `<circle class="ring">` to show the mark, and a large transparent circle as a tap target (about 22 units).

### Answers

- Answers are normalised before checking: accents removed, lowercased, only `a–z` and `0–9` kept. `Világítson a Sarkcsillag!` and `vilagitsonasarkcsillag` are the same answer, so spacing, punctuation and accents never need variants.
- List real variants only (for example with and without an article). Each variant adds one encrypted copy of the next key to the file.
- Follow the author rules in `SECURITY.md`: the last riddle before the ending should have a phrase or similar, not a short code.

### Hints

Two or three per riddle, from a nudge to almost the answer: first where to look, then how to proceed, then the first part of the answer. Hints are encrypted with their riddle, so they are safe.

## Adding a riddle

1. Insert a new stage before the last one in `scenes/game.json`, with its screens (a short story link, then the riddle), `hints` and `answers`.
2. Adjust the story around it: the previous riddle now leads into the new one, and the ending still follows the last riddle.
3. Put any picture it needs in `scenes/art/` (or a generator in `tools/` if it is drawn from data).
4. Build and test (below). Add a solution note to `docs/SOLUTIONS.md`.

The engine needs no change for a new riddle of an existing kind.

## Building

```bash
node tools/build.mjs
```

Builds with the test access code. Needs Node 20.19 or later, with no dependencies. The script refuses a malformed source, and after writing it plays the file through: the code opens the first stage, every accepted answer opens its gate, and a wrong answer does not.

Every build uses fresh random keys, salts and IVs, so `site/game.json` changes completely each time, and saved progress from an older build is dropped (the code is kept). After merging `main` into a branch, rebuild instead of resolving a conflict in `site/game.json`.

### Access codes

```bash
node tools/new-code.mjs
```

prints a new code and the card link. `--save test` or `--save final` also stores it in `scenes/access-codes.json`. The final build on 23 Dec uses:

```bash
node tools/build.mjs --final
```

### Star map picture

```bash
node tools/starmap.mjs
```

redraws `scenes/art/starmap.svg` after a change to `scenes/starmap.json`. Rebuild the game file afterwards.

## Testing locally

```bash
python3 -m http.server 8000 -d site
```

Open <http://localhost:8000>, enter the test code from `scenes/access-codes.json` (or open `http://localhost:8000/#k=<code>`), and play through. Check at phone width (about 390 px) and on a desktop screen, with no console errors.

- `#reset` clears saved progress on this device (after a confirmation).
- `#bench` measures three PBKDF2 runs at 600,000 iterations on the device: open it on a phone to tune `iterations` (target about 1 s per answer check on a mid-range phone).
