# polaris-advent

Polaris: an advent spy mission. A digital escape room for a Christmas game night.

- **Context:** [docs/CONTEXT.md](docs/CONTEXT.md), covering the players, the theme and the constraints.
- **Plan:** [docs/PLAN.md](docs/PLAN.md), covering the iterative approach, timeline, technical approach and roadmap.
- **Security:** [docs/SECURITY.md](docs/SECURITY.md), covering how answers and content are protected on the public site.
- **Adding scenes:** [docs/ADDING-A-SCENE.md](docs/ADDING-A-SCENE.md).
- **Solutions:** [docs/SOLUTIONS.md](docs/SOLUTIONS.md).

## Running locally

It's a static site with no build step, and the game lives in `site/`. Serve that folder, for example with `python3 -m http.server 8000 -d site`, then open <http://localhost:8000>.

Opening `site/index.html` directly as a `file://` page **won't work**: the answer checker needs `crypto.subtle`, which browsers only allow on HTTPS or `localhost`, and scene data is loaded with `fetch`.

## Layout

- `site/` holds the game. This is the only folder that gets deployed.
- `docs/` holds the context, plan and guides. It is never deployed.
- `scenes/` holds the plaintext riddle sources and access codes, and `tools/` the build script that encrypts them into `site/game.json` (`node tools/build.mjs`, see [docs/ADDING-A-SCENE.md](docs/ADDING-A-SCENE.md)). Neither is deployed.

## Deployment

Vercel (Framework Preset: Other, no build command). `vercel.json` sets the output directory to `site`. Every push to `main` deploys to production, and other branches get preview URLs.

## Language

- Everything players see is in **Hungarian**: story, clues, hints and UI.
- Everything else is in **English**: developer docs, code identifiers and comments, branch names, commit messages and pull requests.
- Player-visible strings are Hungarian wherever they are stored, including code and scene data files.
