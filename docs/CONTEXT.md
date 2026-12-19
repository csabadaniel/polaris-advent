# Context

Background and constraints for **POLARIS**, a digital escape room given as a Secret Santa present.

## The gift

- **Recipient:** an escape-room fan. Personal details about the recipient are deliberately kept out of the repo (see Privacy).
- **Occasion:** a Secret Santa exchange on **24 December 2026** (Christmas Eve).
- **Format:** digital only, played in a browser. Nothing else gets printed apart from the card.
- **Delivery:** a card that comes with the physical present. It carries a QR code with the link and the access code (see `SECURITY.md`).
- **Ending:** the Secret Santa is revealed when the present is handed over, so the game's final message can be personal and signed.

## Interests

General interests that riddles and the story can draw on:

- **Reading and screen:** fantasy, mystery and some history. Favourites include *Harry Potter*, *Időfutár* and the TV series *Bones*. Use these as affectionate nods only, never their names, characters, quotes or art.
- **Topics:** forensics and crime-scene investigation; architecture.
- **Sport:** archery, horse riding, skiing.
- **Travel:** cities and excursions rather than beaches, often by train.
- **Animals:** dogs.
- **Puzzle experience:** plays several Kosmos EXIT games a year, including their advent calendars, and a few physical escape rooms a year. Their groups usually finish around the time limit.

## Locations

- Riddles may use these areas: **Hungary** (including **Budapest**), **London** and **Texas**.
- Locations stay at this level: never towns, villages, schools or addresses, anywhere in the repo.

## Players

- **Unpredictable group:** a wider family group of about 8 (children to adults, all Hungarian speakers), a smaller group, or a single player.
- **Device:** design **mobile first** (about 390 px wide, portrait), with desktop as secondary. No TV.
- **Every puzzle is solvable by one person on one device.** Phones are never required alongside another screen.
- **Visuals can be passed around:** bold and high-contrast, with no miniature details and no reliance on pinch-zoom. Story and clue text comes in short chunks one person can read aloud.
- **Difficulty:** hard enough to challenge an experienced solver, but no puzzle shuts anyone out: each one has entry points (spotting, counting, listening) that younger and older players can take on.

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

- **A complete story at every stage:** intro, riddles, outro. The game is built one riddle at a time (see `PLAN.md`), and every iteration can be played from start to finish.
- **Target 4–6 riddles** by the freeze, about 15–20 minutes for a group. One polished riddle with its story is the minimum that ships.
- A proper escape-room feel, added as iterations allow: hints, a timer, an inventory, a final reveal.
- **The ending is on screen only:** the Polaris signal is restored, followed by a personal message signed by the giver.
- **Expandable:** new riddles are added as data, without touching the engine.
- **Optional later:** outdoor walking stages that join the story.

## Constraints

- **Hard deadline:** v1 frozen on **23 Dec 2026**, played on 24 Dec. The release date does not change.
- **Owner time:** short review and playtest slots per iteration (see `PLAN.md`).
- **Hosting:** Vercel (Hobby plan) as a static site, with no build step on Vercel. Production URL: `polaris-advent.vercel.app`.
- **Only the `site/` folder is deployed** (set in `vercel.json`). Docs, riddle sources and helper scripts stay in the private repo.
- **Repo:** private, because it holds the riddle sources and solutions.
- **Cheat-resistance:** the public site must reveal neither the answers nor any personal content, even to someone (or an AI tool) reading the page source. See `SECURITY.md`.

## Privacy

- The site is public (with `noindex`), and preview deployments should be treated as public too.
- **Nothing personal ships in readable form.** All story and riddle content, including any personal reference a riddle needs, is encrypted with the access code on the card before it reaches `site/` (see `SECURITY.md`). Only a generic landing page is readable without the card.
- **Docs hold no personal profile:** no names, relationships, ages, gender or home area. Personal clue material lives only in the private riddle sources under `scenes/`, and only where a riddle needs it.
- **No private photos.** Landmarks are original drawings (see `ASSETS.md`).
- **No faces** in any asset, and strip location metadata from any image added later.
