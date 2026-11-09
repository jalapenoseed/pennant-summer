# Pennant Summer — The Ray Culp Story

A Jalapeño Seed Productions baseball game in development, inspired by Ray Culp’s 1963 rookie season. Working title. Target: colorful SNES-inspired **3D** arcade baseball with whole-team play and historical/alternate career outcomes.

**Current 0.2 is an early 2D batting/pitching preview.** It has three innings plus extras, Philadelphia vs Houston, Historical/Arcade selection, AI batting/pitching, basic synthesized effects, keyboard/touch input, pause and mute. Defense and baserunning outcomes are automated. It does not yet have nine controllable fielders, manual runners, substitutions, historical roster data, 3D assets or a career mode. Historical selection disables specials; it is not yet a complete era rule simulation. The matchup is historical inspiration, not a reconstructed game log.

## Run and test

Node 22+; no npm packages required. `npm run dev` serves http://localhost:5173. `npm test` runs rules and game-loop regression tests. `npm run package:itch` checks assets, builds `dist/` and produces `releases/pennant-summer-html5.zip` (Python 3 required for ZIP packaging; on Windows use `$env:PYTHON='python'` if needed).

Arrows aim; Space pitches/swings; X special in Arcade; P pause; Enter starts/replays. Mobile: Play button, direction pad, Pitch/Swing and Special buttons. A historical match has no special button. Tap the title button to change ruleset.

## Development and art

- [GDD](docs/GDD-v0.1.md)
- [Development gates](docs/DEVELOPMENT.md)
- [Art pipeline](art/README.md), [production plan](art/production-plan.json)
- [Concept board](art/references/concept-board.png), [storyboard](art/references/opening-storyboard.png)

Concept pictures are visual development, not screenshots. Generated jersey numbers, park measurements and newspaper wording are provisional; see GDD corrections. `npm run art:doctor` checks for the local game-dev CLI. No paid provider jobs are auto-submitted. Current host lacks the CLI and the user's production desktop is offline. Specs are ready for that production environment; no canonical models have been made or admitted.

## Delivery

Repository: https://github.com/jalapenoseed/pennant-summer (private).
Itch project: https://jalapenoseed.itch.io/pennant-summer (draft).

GitHub Actions tests and packages every main push/PR and stores an HTML5 artifact. On main it also deploys to `jalapenoseed/pennant-summer:html5` **when repository secret BUTLER_API_KEY is configured**. It never prints that key. Secrets in other personal repositories cannot be read/copied from GitHub. Without a key, builds still succeed and the artifact can be uploaded through itch's editor. Public release remains a separate product decision. No Fly server is necessary for the present static single-player preview.

Original code/art direction and authored writing were developed with AI assistance. Historical source records are separate from fictional scenes. No licensed MLB marks or copied SNES graphics are included. Third-party/runtime asset licensing is tracked per package; do not infer an open-source license from this private repository.
