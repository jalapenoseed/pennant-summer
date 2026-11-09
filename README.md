# Pennant Summer — The Ray Culp Story

A Jalapeño Seed Productions baseball game in development, inspired by Ray Culp’s 1963 rookie season. Working title. Target: colorful SNES-inspired **3D** arcade baseball with whole-team play and historical/alternate career outcomes.

**Current 0.3 development branch is a 3D baseball foundation.** It includes a seeded match engine, nine moving defenders, live ball flight/rolling, manual fielding and throws, runner advance/retreat, both clubs, Historical/Arcade rulesets and three innings with extras, inning-by-inning scoring and a final R/H/E scorecard. Errors are not yet simulated. Hits now preserve the incoming contact point and keep one character through follow-through and the transition into running. The original 3D player/park geometry is an engineering art pass awaiting independent visual acceptance against the concept board.

This is not the complete first-playable milestone. Substitutions, steals, bunts, manual tag-ups, full era rules, verified historical lineups, announcer recordings and career progression remain unfinished. Fly catches return runners automatically. The shortened matchup is historical inspiration, not a reconstructed game log.

## Run and test

Node 22+; no npm packages required. `npm run dev` serves http://localhost:5173. `npm test` runs rules and deterministic simulation regression tests. `npm run package:itch` checks assets, builds `dist/` and produces `releases/pennant-summer-html5.zip` (Python 3 required for ZIP packaging; on Windows use `$env:PYTHON='python'` if needed).

Arrows aim or move the selected fielder; Space pitches/swings or throws to first. Q switches fielder; 1–4 throw to bases; R advances runners and F retreats. Z cycles fastball/curve/changeup; V or Shift adds power to a keyboard swing; X special in Arcade; P pause; Enter starts/replays. Mobile: Play button, direction pad, Pitch/Swing and Special buttons. A historical match has no special button. Tap the title button to change ruleset.

Browser checks require an official Chromium/Playwright host. `npm run qa:browser` exercises normal desktop and mobile controls. `npm run qa:visual` separately advances actual app frames on a controlled clock to capture stable visual evidence and diagnose renderer stalls. Controlled visual completion never counts as interactive performance or gameplay approval. `QA_SCOPE=contact npm run qa:visual` focuses on exact impact, follow-through, character continuity and camera timing. This contact diagnostic advances real simulation and scene poses at each controlled callback, but submits GPU frames only at named checkpoints; its captures do not demonstrate continuous animation or frame rate. `npm run qa:stalls` compares identical inputs under normal and controlled frame scheduling and records bounded traces. GitHub Actions preserves these reports and screenshots as separate artifacts.

## Development and art

- [Agent loop](docs/AGENT-LOOP.md), [visual acceptance criteria](docs/reviews/art-direction.md)
- [GDD](docs/GDD-v0.1.md)
- [Development gates](docs/DEVELOPMENT.md)
- [Art pipeline](art/README.md), [production plan](art/production-plan.json)
- [Concept board](art/references/concept-board.png), [storyboard](art/references/opening-storyboard.png)

Concept pictures are visual development, not screenshots. Generated jersey numbers, park measurements and newspaper wording are provisional; see GDD corrections. `npm run art:doctor` checks for the local game-dev CLI. No paid provider jobs are auto-submitted. Current host lacks the CLI and the user's production desktop is offline. Specs are ready for that production environment; no canonical models have been made or admitted.

## Delivery

Repository: https://github.com/jalapenoseed/pennant-summer (private).
Itch project: https://jalapenoseed.itch.io/pennant-summer (draft).

GitHub Actions tests, captures desktop/mobile browser evidence and packages main/work branch pushes and PRs and stores an HTML5 artifact. On main it also deploys to `jalapenoseed/pennant-summer:html5` **only when repository secret BUTLER_API_KEY is configured and independent release gates approve the exact source fingerprint**. It never prints that key. Secrets in other personal repositories cannot be read/copied from GitHub. Without a key, builds still succeed and the artifact can be uploaded through itch's editor. Public release remains a separate product decision. No Fly server is necessary for the present static single-player preview.

Original code/art direction and authored writing were developed with AI assistance. Historical source records are separate from fictional scenes. No licensed MLB marks or copied SNES graphics are included. Third-party/runtime asset licensing is tracked per package; do not infer an open-source license from this private repository.
