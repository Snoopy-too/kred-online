# KRED Module — Agent Guidelines

- **Minimal Code Philosophy (`/ponytail`)**: Prefer the shortest, simplest working solution. Avoid over-engineering, boilerplate, and unnecessary dependencies.
- **boardgame.io Stack**: Follow boardgame.io patterns cleanly (deterministic state mutations, separated phases/moves, strict `playerView` information hiding).
- **Separation of Concerns**: Keep script, markup, and styles cleanly separated; keep files modular and readable.
- **Build & Test**:
  - Single `esbuild` script: [scripts/build.mjs](scripts/build.mjs)
    - `npm run build:all` — builds `game.cjs`, `bot-runner.cjs`, `client.js`, and `style.css` in parallel (~150–200 ms).
    - `npm run build:module` — client bundle only (`client.js` + `style.css`; browser refresh only).
    - `npm run build:server` — server bundles only (`game.cjs` + `bot-runner.cjs`; requires `pm2 restart tfd-lobby`).
  - Tests: `npm test` (or targeted `node --test test/<file>.test.js`).
- **Lobby Toolbar Integration**: Configure the KRED logo, manual URL, and checkbox options (`skipDraft`, `expertMode`) in `game.json`, and wire zoom, admin `devTools` (including Arrange Components), and `saveLoad` via `window.tfdMatchToolbar.configure(...)` (see parent `/var/www/tfd/lobby/AGENTS.md`).
- **Rules Source of Truth**: The canonical KRED manual is `https://theflyingdutchmen.games/KRED/manual?standalone=1`, summarized in [docs/RULES.md](docs/RULES.md).
