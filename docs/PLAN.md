# Plan

## Timeline

| Date | Milestone | Owner | Claude |
|---|---|---|---|
| 13–14 Dec | Brief | Answer the open questions in `CONTEXT.md` (1.25 h) | Repo setup, docs, placeholder deploy |
| 14–16 Dec | Story and puzzle design, then the engine | Optional assets: photos to replace the drawn landmarks, a voice clip for the ending (up to 1.5 h) | Story outline, puzzle chain, scene engine; privacy review before anything personal is deployed (see Risks) |
| 16–17 Dec | Design review and proofread | Review story and puzzles, flag anything off (1 h), then a native proofread of all story, clue and hint text (0.75 h) | Revise the design, then lock the text |
| 17–18 Dec | v1 build | | All scenes, hints, timer, final reveal |
| 18–19 Dec | Owner playtest | Play v1 on a phone and a computer, take notes (1.5 h) | Fixes |
| 20–21 Dec | Polish | Second round of feedback (1 h) | Fixes, sound, visual polish |
| 22 Dec | Blind playtest | Timed test with 2–3 people who don't know the answers, plus a 15-minute read of any text changed since the proofread (1 h) | Difficulty tuning |
| 23 Dec | **Freeze** | QR code and card (1 h) | Final check; nothing new after this |
| 24 Dec | Play | | |

**Owner total: about 9 h** (1.25 + 1.5 + 1.75 + 1.5 + 1 + 1 + 1). It drops to about 7.5 h if the optional assets are skipped.

## Game structure (v1)

- **Intro briefing:** a mission message read aloud that sets the stakes.
- **7–8 puzzles in parallel tracks.** Two or three are open at once, so a group can split up, and each is still solvable alone on one device.
- **A mix of difficulty:**
  - easy observation and search puzzles that the 10-year-olds and older relatives can lead;
  - medium puzzles (combination locks, ordering);
  - hard ones that challenge the recipient but still have a part others can do (ciphers, audio or visual tricks).
- **A meta-puzzle** that combines one piece from each solved puzzle into the final code.
- **A final reveal on screen:** the Polaris signal is restored, then a personal message signed by the giver.
- **Personal content** (family facts, in-jokes) makes the puzzles impossible to google.

### Example puzzle types

- Clickable image search with hidden objects.
- A substitution or keyword cipher where the key is something personal.
- A combination lock whose digits are scattered across earlier scenes.
- Morse in an audio clip, or a message hidden in an image.
- A logic or ordering puzzle driven by story clues.
- A Hungarian word puzzle built on digraphs (`gy`, `sz`, `zs`) or accented letters.

## Escape-room features

- A countdown timer that can run over time, so the group always finishes.
- Hints in tiers, each costing a +1 minute penalty.
- An inventory of found items and codes.
- Sound cues on success and failure (with a mute toggle).
- Progress saved in the browser, so a reload doesn't lose the game.

## Technical approach

- **Static site:** plain HTML, CSS and JavaScript with no framework and no build step.
- **Only `site/` is deployed.** `vercel.json` sets `outputDirectory` to `site`, so `docs/`, the README and helper scripts (such as the answer-hash generator) are never published. Anything players must not see stays outside `site/`.
- **Data-driven scenes:** each scene is a self-contained entry in a scene data file under `site/`. The engine renders scenes and checks answers, and adding a scene means adding data (see `ADDING-A-SCENE.md`).
- **Answer checking:** answers are normalised (lowercase, trimmed, accents and spacing removed), then hashed with PBKDF2-SHA-256 (about 100k iterations, per-game salt) via `crypto.subtle`. Plain-text answers never ship.
  - *Threat model:* the salt ships with the client, so this keeps answers out of a casual View Source rather than making them truly secret. The slow hash makes brute-forcing short answers (for example a 4-digit code) take longer than solving the puzzle, which is enough for a family game.
  - `crypto.subtle` only works in a secure context (HTTPS or `localhost`), so the game must be served, not opened as a file.
- **Layout:** mobile first (about 390 px, portrait), desktop second, no TV. One column, large tap targets, short text chunks, and bold visuals that work when a phone is passed around.
- **State:** `localStorage` with a safe fallback to memory, plus a host-only "reset game" option.

## Expansion roadmap (after v1)

1. **More indoor scenes**, added as new scene entries.
2. **Outdoor stages:**
   - *Recommended:* the answer can only be found at the location (a date on a plaque, a word on a sign, the number of steps). No GPS is needed.
   - *Optional:* a GPS check-in that unlocks the stage within about 50 m. Needs location permission, and is less reliable.
   - Short, well-lit routes, since it gets dark around 16:00 in December.
   - About 30–45 minutes of owner time per location to scout it and record the clue.
3. **Reuse:** the engine is theme-agnostic, so a future game could reuse it with new scene data.

## Risks

| Risk | Mitigation |
|---|---|
| Too easy for an experienced solver | Blind playtest on 22 Dec, plus an optional hard bonus puzzle |
| Some players left out | Parallel tracks and puzzles at mixed difficulty |
| Scope creep before the deadline | Freeze on 23 Dec; extras go on the roadmap |
| Phone keyboard or accent problems | Accent-insensitive answer checks |
| Answers visible in the source | Hashed answers |
| Personal details exposed on the public site (her home area, interests, dog's name and the family's locations together could identify her) | Privacy review during design, before any personal content reaches `site/`. Aim for stronger but not excessive protection. Options to weigh: keep identifying details only in hashed answers, vague wording in shown text, an access code printed on the card, and encrypting scene data with that code so it can't be read in View Source without the card |
| Played alone or in a small group | Every puzzle solvable by one person on one device; tiered hints; include a solo run in the 22 Dec playtest |
