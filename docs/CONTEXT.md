# Context

Background and constraints for **POLARIS**, a digital escape room given as a Secret Santa present.

## The gift

- **Recipient:** an 18-year-old Hungarian girl who loves escape rooms. Her name is deliberately kept out of the repo.
- **Occasion:** a Secret Santa exchange on **24 December 2026** (Christmas Eve).
- **Format:** digital only, played in a browser. Nothing gets printed.
- **Delivery:** a link, for example a QR code inside the card that comes with her physical present.
- **Giver:** her uncle. The Secret Santa is revealed when the present is handed over, so the game's final message can be personal and signed.

## About her

Only what the puzzles need. Locations are recorded at area level only (see Privacy).

- **Reading and screen:** reads a lot. Likes fantasy, mystery and some history. Favourites include *Harry Potter*, *Időfutár* and the TV series *Bones*. Use these as affectionate nods only, never their names, characters, quotes or art.
- **Ambitions:** once wanted to be a crime-scene investigator; starts architecture at university next year.
- **Sport:** competes in amateur archery; sometimes rides horses; skis a few times a year.
- **Travel:** loves travelling, prefers cities and excursions to beaches, and often travels by train.
- **Home area:** Sopron.
- **Pet:** a very small dog called Papucs.
- **Puzzle experience:** plays several Kosmos EXIT games a year (some with the wider family), buys their advent calendars, and does a few physical escape rooms a year. Her group usually finishes around the time limit; her last physical room was solved minutes before the end.

## Family

- Spread across four areas: **Sopron**, **Budapest**, **London** and **Texas**.

## Players

- **Unpredictable group:** the wider family (about 8 people, aged 10 to 55, all Hungarian), the immediate family, or occasionally she plays **alone**.
- **Device:** design **mobile first** (about 390 px wide, portrait), with desktop as secondary. No TV.
- **Every puzzle is solvable by one person on one device.** Phones are never required alongside another screen.
- **Visuals can be passed around:** bold and high-contrast, with no miniature details and no reliance on pinch-zoom. Story and clue text comes in short chunks one person can read aloud.
- **Difficulty:** hard enough that an experienced solver finishes near the time limit, but no puzzle shuts the family out: each one has entry points (spotting, counting, listening) that younger and older relatives can take on.

## Language

- **Everything players see is in Hungarian:** story, clues, hints and UI.
- Developer docs (this folder), code comments and commit messages are in **English**.
- The owner is a native Hungarian speaker and proofreads all player-facing text.
- Answer checks accept input typed without accents (`szív` = `sziv`, `tükör` = `tukor`), so phone keyboards are never a blocker.
- Because `o`, `ó`, `ö` and `ő` (and likewise `u`, `ú`, `ü`, `ű`, etc.) become the same letter, no answer may depend on telling them apart (e.g. `öt` vs `ót`).

## Theme

- **Codename: POLARIS**, an advent spy mission. The players are agents.
- Working premise: the Polaris (North Star) signal has gone dark, and the agents must restore it before Christmas.
- The name reads the same in Hungarian and English. Display title: **POLARIS – Advent**.

## Goals

- **At least 10–15 minutes of play** for a group of 8. Groups solve faster, so plan for 7–8 puzzles.
- **Timer of about 20 minutes** that a typical group finishes close to, like her real rooms. A solo player or small group may run over, which the timer allows.
- Compelling and polished, with a proper escape-room feel: timer, hints, inventory, a final reveal.
- **The ending is on screen only:** the Polaris signal is restored, followed by a personal message signed by the giver. No physical gift is hidden.
- **Expandable:** new scenes can be added without touching the engine.
- **Optional later:** outdoor walking stages that join the story.

## Constraints

- **Owner time budget:** about 9 hours for v1, or about 7.5 hours if the optional assets are skipped (breakdown in `PLAN.md`).
- **Hard deadline:** v1 frozen on **23 Dec 2026**, played on 24 Dec.
- **Hosting:** Vercel (Hobby plan) as a static site, with no build step. Production URL: `polaris-advent.vercel.app`.
- **Only the `site/` folder is deployed** (set in `vercel.json`). These docs and any helper scripts stay private even though the site is public.
- **Repo:** private, because it holds personal details and puzzle solutions.
- **Cheat-resistance:** answers are never stored in plain text in shipped code, because the recipient may well open View Source.

## Privacy

- The site is public (with `noindex`), and her interests, home area and pet together could identify her. A privacy review is planned before anything personal reaches `site/` (see Risks in `PLAN.md`).
- **Locations only at area level:** Sopron, Budapest, London, Texas. Never villages, schools or addresses, anywhere in the repo.
- **No private photos for now.** Landmarks are original drawings (see `ASSETS.md`).
- **No faces** in any asset, and strip location metadata from any photo added later.

## Open questions

Answered on 13–14 Dec; the answers are recorded above. Still to come from the owner, if anything turns up:

- [ ] Family in-jokes and shared memories that could become clues.
- [ ] A meaningful number or date (birthday, trip year) to use as a code.
- [ ] A Christmas tradition (recipe, ritual, carol) for the advent theme.
- [ ] Optional: photos to replace the drawn landmarks, and a short voice clip for the ending.
