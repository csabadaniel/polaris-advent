# polaris-advent

Polaris: an advent spy mission. A digital escape room for a Christmas family game night.

- **Context:** [docs/CONTEXT.md](docs/CONTEXT.md), covering who it's for, the players, and the constraints.
- **Plan:** [docs/PLAN.md](docs/PLAN.md), covering the timeline, game structure, technical approach and roadmap.
- **Adding scenes:** [docs/ADDING-A-SCENE.md](docs/ADDING-A-SCENE.md).

## Running locally

It's a static site with no build step. Serve the repo root, for example with `python3 -m http.server 8000`, then open <http://localhost:8000>.

## Deployment

Vercel (Framework Preset: Other, no build command). Every push to `main` deploys to production, and other branches get preview URLs.
