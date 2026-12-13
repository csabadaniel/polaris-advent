# Plan

## Timeline

| Date | Milestone | Owner | Claude |
|---|---|---|---|
| 13–14 Dec | Brief | Answer the open questions in `CONTEXT.md` (1.25 h) | Repo setup, docs, placeholder deploy |
| 14–16 Dec | Story and puzzle design, then the engine | Gather assets: photos, optional voice clip (1.5 h) | Story outline, puzzle chain, scene engine |
| 16–17 Dec | Design review | Review story and puzzles, flag anything off (1 h) | Revise the design |
| 17–18 Dec | v1 build | Native proofread of all text (0.75 h) | All scenes, hints, timer, final reveal |
| 18–19 Dec | Owner playtest | Play v1 on phone and TV, take notes (1.5 h) | Fixes |
| 20–21 Dec | Polish | Second round of feedback (1 h) | Fixes, sound, visual polish |
| 22 Dec | Blind playtest | Timed test with 2–3 people who don't know the answers (1 h) | Difficulty tuning |
| 23 Dec | **Freeze** | QR code or card, hide the physical gift if needed (1 h) | Final check; nothing new after this |
| 24 Dec | Play | | |

**Owner total: about 9 h.** The asset step can shrink if time is short.

## Game structure (v1)

- **Intro briefing:** a mission message read aloud that sets the stakes.
- **7–8 puzzles in parallel tracks.** Two or three are open at once, so the group can split up.
- **A mix of difficulty:**
  - easy observation and search puzzles that the 10-year-olds and older relatives can lead;
  - medium puzzles (combination locks, ordering);
  - hard ones aimed at the recipient (ciphers, audio or visual tricks).
- **A meta-puzzle** that combines one piece from each solved puzzle into the final code.
- **A final reveal,** either an on-screen ending or directions to the hidden physical gift.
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

- **Static site:** plain HTML, CSS and JavaScript with no framework and no build step. Vercel serves the repo root.
- **Data-driven scenes:** each scene is a self-contained entry in a scene data file. The engine renders scenes and checks answers, and adding a scene means adding data (see `ADDING-A-SCENE.md`).
- **Answer checking:** answers are normalised (lowercase, trimmed, accents and spacing removed), then compared as salted SHA-256 hashes. Plain-text answers never ship.
- **Layout:** works on a large TV screen (cast from a laptop or phone) and on phones. Text is large and readable from a sofa.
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
| TV or casting issues on the day | Works on a laptop or phone as a fallback; test the setup on 22 Dec |
