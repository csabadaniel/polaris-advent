# Context

Background and constraints for **POLARIS**, a digital escape room given as a Secret Santa present.

## The gift

- **Recipient:** an 18-year-old Hungarian girl who loves escape rooms. Her name is deliberately kept out of the repo.
- **Occasion:** a Secret Santa exchange on **24 December 2026** (Christmas Eve).
- **Format:** digital only, played in a browser. Nothing gets printed.
- **Delivery:** a link, for example a QR code inside a card.

## Players

- **About 8 people**, aged **10 to 55**. All Hungarian, from the wider family.
- They play **together as a group**, probably around one big screen (a TV via casting) with phones as helpers.
- The recipient is the most experienced solver, so the puzzles have to challenge her and still let younger and older relatives contribute.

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
- Compelling and polished, with a proper escape-room feel: timer, hints, inventory, a final reveal.
- **Expandable:** new scenes can be added without touching the engine.
- **Optional later:** outdoor walking stages that join the story.

## Constraints

- **Owner time budget:** about 9 hours for v1, or about 8 hours if asset gathering is trimmed (breakdown in `PLAN.md`).
- **Hard deadline:** v1 frozen on **23 Dec 2026**, played on 24 Dec.
- **Hosting:** Vercel (Hobby plan) as a static site, with no build step. Production URL: `polaris-advent.vercel.app`.
- **Only the `site/` folder is deployed** (set in `vercel.json`). These docs and any helper scripts stay private even though the site is public.
- **Repo:** private, because it holds personal details and puzzle solutions.
- **Cheat-resistance:** answers are never stored in plain text in shipped code, because the recipient may well open View Source.

## Open questions (owner to answer)

- [ ] Her interests: hobbies, favourite films, books, music, pets.
- [ ] Family in-jokes and shared memories that could become clues.
- [ ] How many real escape rooms she has done, to calibrate difficulty.
- [ ] The ending: does it reveal a physical gift's hiding place, or only a reveal on screen?
- [ ] Photos or a voice clip to use as assets (3–4 photos are enough).
- [ ] Where it will be played: at the gift exchange itself, or later at home? Is a TV available?
