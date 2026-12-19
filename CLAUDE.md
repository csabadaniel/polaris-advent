# Agent instructions

See `README.md` for project intent, priorities and language rules, and the developer docs in the `docs/` folder.

## Git
### Branches
- Start each task on a new branch: fetch first, then branch from `origin/main`.
- Use a simple kebab-case branch name with no prefix (e.g. `add-route-map`, not `claude/add-route-map` or `feature/add-route-map`).
- The name must describe the change in 2–5 English words. Never use generated or random names (e.g. `trusting-mendel-o2xx1i`, `fix-1712345678`).
- Sessions that assign a branch (e.g. `claude/<random-words>` in cloud sessions) must not push to it. Before the first push, rename the branch to a sensible name following the rules above (`git branch -m <new-name>`) and push it with `git push -u origin <new-name>`. This instruction is the user's explicit permission to push to the renamed branch.
- If the assigned branch was already pushed (e.g. a resumed session), keep working on it and its pull request rather than opening a duplicate, and tell the user.
- To bring a branch up to date with `main`, merge `origin/main` into it; do not rebase.

### Commit messages
- The headline is a single line with no type prefix (e.g. `Add route map`, not `feat: add route map`).
- Do not add a descriptive body below the headline.
- Attribution trailers (`Co-Authored-By:`, `Claude-Session:`) are allowed after a blank line.
- Draft commit messages from the changeset alone; strictly ignore chat history.

Example:

```text
Add route map

Co-Authored-By: ...
Claude-Session: ...
```

### Pull requests and merging
- Open a pull request only when asked.
- PR titles follow the commit message headline rules above, including drafting from the changeset alone.
- Merge only when asked.
- Merge with squash only. Use the PR title as the squash commit headline; the squash commit body may contain only attribution trailers, not the list of squashed commits.
- Every push to `main` deploys to production on Vercel; other branches get preview URLs. Treat a merge as a release.
- After the v1 freeze (23 Dec 2026), merge only fixes the owner explicitly asks for.

## Language
- Follow the Language section in `README.md`: Hungarian for player-facing text, English for everything else, including branch names and commit messages.
- Player-facing text is everything a player can see: story, clues, hints, UI labels, alerts and `<title>`. Set `lang="hu"` on pages.
- The owner is a native Hungarian speaker and proofreads all player-facing text; keep it easy to find (in scene data, not scattered through code) and point out new or changed text when reporting work.

## Build and test
- Static site with no build step, no package manager and no dependencies. Do not add a framework, bundler or `package.json` without the owner's agreement.
- Run locally by serving the `site/` folder: `python3 -m http.server 8000 -d site`, then open <http://localhost:8000>. Opening `site/index.html` directly as a `file://` page won't work: the answer checker needs `crypto.subtle` (HTTPS or `localhost` only) and scene data is loaded with `fetch`.
- There is no automated test suite or linter yet. Check changes in a browser (headless Chromium via Playwright is fine): no console errors, and the layout works at phone width (about 390 px, the main target) and on a desktop screen (about 1440×900).
- Build the encrypted game file after any change in `scenes/`: `node tools/build.mjs` (test access code; `--final` for the release build). It needs Node 20.19+, checks the source and plays the result through with every accepted answer. Commit `site/game.json` with the source change. Details in `docs/ADDING-A-SCENE.md`.
- New access code: `node tools/new-code.mjs` (`--save test` or `--save final` stores it in `scenes/access-codes.json`).
- Star map picture: `node tools/starmap.mjs` redraws `scenes/art/starmap.svg` from `scenes/starmap.json`; rebuild afterwards.
- In the browser, `#reset` clears saved progress and `#bench` times one answer check (PBKDF2) on the device.

## Conventions
- Plain HTML, CSS and JavaScript (ES modules allowed), served as-is from `site/`, with `site/index.html` as the entry point. `site/` is the only deployed folder (`vercel.json` sets it as the output directory); everything the game needs must live there.
- Developer docs go in `docs/`, riddle sources in `scenes/` and helper scripts in `tools/`; none of them is deployed. Keep anything players must not see, such as solutions, out of `site/`.
- Scenes are data-driven: adding a scene means adding a data entry and rebuilding the encrypted game file, not changing the engine.
- Work iteratively (see `docs/PLAN.md`): every iteration ships a complete, playable game (intro, riddles so far, outro).
- Follow `docs/SECURITY.md`. Nothing in `site/` may reveal an answer, a hash of an answer, or any story, riddle or personal content in readable form: all of it ships only encrypted under the card's access code, and answers unlock later content through key derivation. Readable files in `site/` (landing page, engine, generic landmark drawings) stay generic.
- Answers are normalised (accents removed, lowercased, only `a–z` and `0–9` kept), so input is accepted with or without accents. Follow the author rules in `docs/SECURITY.md`: the final gate should come from a larger space than a short code.
- Plain-text riddle sources, answers and access codes live in `scenes/`, and solution notes in `docs/`. Neither is ever deployed.
- Keep personal details out of the docs: no names, relationships, ages, gender or home area. Personal references appear only in the riddle sources under `scenes/`, and only where a riddle needs them.
- Record locations at area level only (Hungary, Budapest, London, Texas): never towns, villages, schools or addresses, in docs, code or assets.
- Design mobile first, desktop second, no TV: one column, large tap targets, bold visuals without miniature details (a phone gets passed around), every puzzle solvable by one person on one device, and respect `prefers-reduced-motion`.
- Persist game state in `localStorage` with a safe fallback to memory, so a reload never loses progress.
- Keep pages out of search engines (`<meta name="robots" content="noindex, nofollow">`).
