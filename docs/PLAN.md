# Plan

## Approach: iterative

The game is built one riddle at a time. Every iteration ships a **complete, playable game** (intro, all riddles so far, outro) to a Vercel preview for testing, so the game is releasable at any point and the freeze date never depends on finishing a fixed number of puzzles.

1. **Iteration 1:** the engine, the encryption pipeline, and the story's **intro, one riddle and the outro**. Deployed for testing.
2. **Iterations 2 onwards:** add one riddle each, and adjust the story (intro, links between riddles, outro) as it grows. Deployed for testing after each one.
3. **Freeze:** whatever has been tested by 23 Dec ships. Nothing new after that.

## Timeline

The release date does not change: freeze on **23 Dec 2026**, play on **24 Dec**.

| Date | Milestone | Owner | Claude |
|---|---|---|---|
| 19 Dec | Re-plan | Approve the new plan and security design | Plan, privacy clean-up, security design (`SECURITY.md`) |
| 19–20 Dec | **Iteration 1** | Proofread intro, riddle and outro; play the preview on a phone (about 45 min) | Engine, build script, story outline, riddle 1, preview deploy |
| 20–22 Dec | **Iterations 2…n**, one riddle each | Proofread and play each preview (about 30 min per riddle) | Next riddle, story tweaks, hints, escape-room features as time allows |
| 22 Dec | Blind playtest, final access code | Timed test with 2–3 people who don't know the answers, including a solo run (about 1 h); prepare the card with the QR code and final access code (about 1 h) | Difficulty tuning, fixes; generate the final access code and the card's QR code |
| 23 Dec | **Freeze** | Print the card | Final build with the final access code, check on phone and desktop; nothing new after this |
| 24 Dec | Play | | |

**Target:** 4–6 riddles by the freeze. **Minimum:** iteration 1, polished.

## Iteration 1 scope

- **Landing page:** generic and readable, asks for the access code (or takes it from the QR link). No personal content.
- **Engine:** loads the encrypted game file, unlocks stages with the card and the answers (see `SECURITY.md`), renders story and riddle screens from data, saves progress in `localStorage` with a memory fallback, and has a reset through a hidden `#reset` link (with a confirmation) that clears local progress only.
- **Build script** in `tools/`: encrypts the riddle sources in `scenes/` into `site/`, and generates access codes.
- **Story:** the intro briefing, one riddle with tiered hints, and an outro that already works as an ending (the Polaris signal restored, then a personal message from the giver).
- **Checks:** no console errors, works at about 390 px and at about 1440×900, `prefers-reduced-motion` respected, PBKDF2 cost measured on a phone.

## Later iterations

Each one adds a riddle and, if there is time, one feature, in roughly this order:

1. Tiered hints (if not complete in iteration 1).
2. A countdown timer that can run over, with a +1 minute penalty per hint.
3. An inventory of found items and codes.
4. Parallel riddles (two or three open at once) so a group can split up.
5. A meta riddle that combines pieces from earlier riddles into the final code.
6. Sound cues on success and failure, with a mute toggle.

### Riddle mix

Aim for a spread across iterations:

- easy observation and search riddles that younger and older players in a mixed-age group can lead;
- medium ones, the core of the game (combination locks, ordering, ciphers, audio or visual tricks);
- at most one harder riddle, optional, that still has a part others can do.

Example types: a clickable image search, a keyword cipher, a lock whose pieces are scattered across earlier screens, Morse in audio, a logic or ordering puzzle, a Hungarian word puzzle built on digraphs (`gy`, `sz`, `zs`).

Answers must follow the author rules in `SECURITY.md` (no gate that is only a short number).

## Technical approach

- **Static site:** plain HTML, CSS and JavaScript with no framework and no build step on Vercel.
- **Only `site/` is deployed.** `vercel.json` sets `outputDirectory` to `site`, so `docs/`, `scenes/`, `tools/` and the README are never published.
- **Data-driven scenes:** riddle sources live in `scenes/` and are encrypted into one game file in `site/`. Adding a riddle means adding data and rebuilding, not changing the engine (see `ADDING-A-SCENE.md`).
- **Answer checking and content protection:** all content is encrypted with AES-256-GCM. The card's access code opens the start, and each answer unlocks the next stage through PBKDF2-derived keys, so no answer or answer hash ships. Full design and threat model in `SECURITY.md`.
- **Secure context:** `crypto.subtle` only works over HTTPS or on `localhost`, so the game must be served, not opened as a file.
- **Layout:** mobile first (about 390 px, portrait), desktop second, no TV. One column, large tap targets, short text chunks, bold visuals that work when a phone is passed around.

## Expansion roadmap (after v1)

1. **More riddles**, added as new scene entries.
2. **Outdoor stages:**
   - *Recommended:* the answer can only be found at the location (a date on a plaque, a word on a sign). No GPS needed.
   - *Optional:* a GPS check-in within about 50 m. Needs location permission and is less reliable.
   - Short, well-lit routes, since it gets dark around 16:00 in December.
3. **Reuse:** the engine is theme-agnostic, so a future game could reuse it with new scene data.

## Risks

| Risk | Mitigation |
|---|---|
| Too little time before the freeze | Iterative delivery: every iteration is a complete, releasable game |
| Difficulty off target (too hard or too easy) | Blind playtest on 22 Dec; tiered hints; an optional harder riddle |
| Some players left out | Mixed difficulty; parallel riddles once there are enough of them |
| Answers or personal content read from the public site, by people or AI tools | All content encrypted under the card's access code, answers as key-derivation inputs (see `SECURITY.md`) |
| Answer brute-forced by someone holding the card | Accepted risk: it only spoils their own game. Slow PBKDF2 per guess adds friction, and the final gate follows the author rules (see `SECURITY.md`) |
| Card lost or QR code unreadable | Access code also printed in readable form for manual entry |
| Phone keyboard or accent problems | Accent-insensitive normalisation before key derivation |
| Slow answer check on older phones | Iteration count measured in iteration 1 and tuned, with a "checking…" state |
| Played alone or in a small group | Every riddle solvable by one person on one device; tiered hints; a solo run in the blind playtest |
