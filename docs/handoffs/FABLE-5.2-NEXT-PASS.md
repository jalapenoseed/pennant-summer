# Fable 5.2 handoff — Pennant Summer

Prepared November 9, 2026, for Jalapeño Seed Productions. Working title: **Pennant Summer — The Ray Culp Story**. The user wants Fable to take the next development pass and demonstrate a meaningful improvement to the actual game.

## Your assignment

Continue this project from its existing 3D source. Deliver a visibly better, playable baseball pass with evidence from the running game. Prioritize reliable play, readable batting/contact/fielding, and convincing player presentation. Preserve whole-team baseball and the historical identity. The user has explicitly rejected plain, low-quality placeholder graphics.

Do useful implementation work, review it independently, fix observed defects, and return a build plus a clear change summary. Do not spend the entire pass writing plans or test infrastructure. Do not restart with a simpler toy, replace gameplay with a mockup, or label concept imagery as a game screenshot. If production assets are unavailable, make bounded improvements to the current renderer and gameplay while documenting the asset blocker.

## Where to start

| Resource | Location |
| --- | --- |
| Canonical private repository | https://github.com/jalapenoseed/pennant-summer |
| Active development branch | `work/agent-loop-3d` — **do not start from main**, which contains the older rejected prototype |
| Existing draft PR | https://github.com/jalapenoseed/pennant-summer/pull/3 |
| Private development demo | https://pennant-summer-demo.goodyartist.chatgpt.site/ |
| Itch project | https://jalapenoseed.itch.io/pennant-summer — draft; not updated with this build |
| Baseline GitHub head before this handoff document | `81a77f9e73b6c75905d120c0e6598d3131a3c65e` |
| Baseline Git tree | `0deb1e6d46ce2e9c01e99179ef35b48020d03868` |
| Browser-reviewed gameplay source commit | `de8398f7355ea3eef3dc232627ebca75ea507926` |
| Reviewed runtime fingerprint | `00a5e1b1ccc8f94ea910d0f159badd415d941269ef9373b933fa1e5233b03bda` |
| Exact CI evidence | https://github.com/jalapenoseed/pennant-summer/actions/runs/42588327866 |

Read `AGENTS.md`, `README.md`, `docs/reviews/round-003.md`, `docs/reviews/runtime-qa.md`, and the latest section of `docs/reviews/art-direction.md`. Then look at both images in `art/references/` and the packaged actual-game images. The boards define the art ambition; they do not prove that ambition is implemented.

The ZIP contains a source snapshot without `.git`. With repository access, fetch and create a separate working branch from the active development branch, for example `work/fable-5-2-next-pass`. Preserve unrelated changes. Prefer a draft PR against `work/agent-loop-3d` for an isolated comparison. Without GitHub access, work in the supplied `project/` folder and return the changed source and a patch/change list. You do not need repository access to run the supplied game locally.

## The game we are making

Fast, entertaining baseball set in 1963, anchored by Ray Culp's rookie season with Philadelphia. Ken Griffey Jr. SNES supplies pace, camera clarity and immediate whole-team control; Baseball Simulator supplies optional exaggerated abilities. The look is colorful, detailed 3D with expressive adult athletes, readable silhouettes, period-inspired equipment, an urban ballpark and a vintage broadcast HUD.

Historical mode has grounded baseball without powers. Arcade mode adds abilities on the same underlying baseball rules. Culp is a controllable Philadelphia pitcher, but this must include batting, pitching, defense and baserunning for the whole selected team. The opening target is a three-inning Philadelphia/Houston exhibition; career and complete seasons come later.

Keep the title provisional. Preserve the GDD's separation of sourced facts, provisional research and fictional presentation. Its history register corrects the April 10 debut to relief work, marks the Houston lineup and stadium geometry as needing further verification, and identifies the main Connie Mack scoreboard as electric. Do not reintroduce conflicting assumptions from the original brief or concept-board lettering. The current roster, park and repertoire are not a verified reconstruction; do not present them as one.

`docs/GDD-v0.1.md` is the design vision, not a current feature checklist. Its control table is proposed design; `README.md` and the code describe current bindings. The missing original full technical work order was never recovered. Continue the established Three.js/JavaScript implementation; do not invent an engine-migration requirement.

## What exists and what is proved

Implemented source includes a seeded simulation, nine moving defenders, batted-ball flight/rolling, manual fielding and throws, runner advance/retreat, opposing AI, team selection, two rulesets, three innings with extras, inning runs and a final R/H/E scorecard. Errors are not simulated. Fly catches currently return runners automatically. These features exist in source; full interactive milestone acceptance remains open.

The last pass fixed outgoing contact resetting to a generic point and the batter disappearing when a separate runner appeared. Incoming and outgoing ball now share the actual contact point. One hitter/model/mesh stays through the swing, follow-through and transition into running. Both hands stay on the bat, equipment release is explicit, and the automatic plate camera dwells for 280 ms while the live simulation continues. Opposing AI selection markers are hidden during player batting. Preserve these fixes.

| Check | Actual result |
| --- | --- |
| Rules and simulation tests | 27 passed at the reviewed source |
| Asset checks and HTML5 build | Passed; zero external canonical model packages admitted |
| Sampled contact diagnostic | 70 checks passed; 10 actual game captures |
| Independent evidence review | Source hashes, image bytes/hashes, same actor/mesh, ball origin, grip/contact tolerance and camera boundary checked |
| Ordinary browser smoke | Failed: desktop 16-second capture deadline, mobile Play locator 10-second timeout; 45 required assertions unexecuted |
| Continuous animation / ordinary interactive acceptance | Not passed |
| Physical iPhone test | Not completed |
| Art and public/itch release | Not approved |

The sampled diagnostic runs actual app callbacks and CPU scene poses but submits GPU frames only at named checkpoints. It does **not** prove smooth animation, responsive controls, frame rate or full innings. Do not convert those 70 checks into a claim that the ordinary game passed.

The private demo is a separate hosted snapshot of this same gameplay source. Hosting succeeded; the cloud preview browser subsequently reported failure to create a WebGL context. This is an observed environment failure, not proof that every user's browser fails. The user has not supplied a confirmed physical-device result. Reproduce in a usable browser and distinguish host configuration from application defects.

## Next pass priorities

### 1. Establish reliable normal play

Open the existing game in a normal WebGL-capable browser. Exercise real input and complete a three-inning game: pitch, swing, field, throw, control runners, transition innings and reach the final score. Repeat the important controls in both rulesets and with both selected teams. Check mobile layout and touch cancellation; use a physical iPhone when available and label viewport emulation separately.

Fix reproducible game defects. Keep the normal smoke assertions and honest failed/blocked statuses. Do not lengthen timeouts, remove detail, skip assertions or turn off continuous rendering merely to report a pass. A diagnostic can isolate an environment issue without certifying gameplay.

Prior traces show long WebGL readback/command waits, not a proven ultimate GPU cause. The alternate SwiftShader driver-mode experiment failed and was reverted. Avoid blindly repeating backend experiments. The previous cloud host also restricted local browser execution; do not bypass those restrictions. Use your permitted environment and record actual results.

### 2. Clear the catcher from the contact sequence

The catcher rises into the foreground at +80/+180 ms and blocks the hitter's torso, hands and weight transfer on desktop and mobile. This is the next concrete presentation defect.

The art reviewer suggests comparing a bounded catcher crouch during the 280 ms plate dwell, then blending into the catcher's actual run/field pose. Preserve catcher AI and root movement. Avoid an indefinitely crouching character when the user manually locks the plate camera. If silhouette overlap remains, compare camera framing deliberately rather than flipping camera sides speculatively. Do not replace one obstruction with sliding feet or body intersections.

Capture exact impact, +80 ms, +180 ms, first stride and live field at the same desktop/mobile sizes. Include the manually locked plate case. Add a short continuous gameplay recording where your environment supports it. Preserve ball/runner continuity and single-actor identity; keep the bat on the hands through contact.

### 3. Improve the principal player and kit

Current models are procedural engineering art. Their rigid tube-like sleeves, segmented pelvis/clothing, generic faces and weak weight transfer remain below the concept. Prioritize a convincing athlete at the plate over more background signs or crowd density. Show continuous shoulder/torso/pelvis/thigh forms, grounded cleats, purposeful poses, readable hands and believable leather/cloth. Retain the project's colorful 3D identity.

Use `art/specs/player-base.md`, `equipment-kit.md`, `park-kit.md`, `art/production-plan.json`, and `art/README.md`. Established production path: references → suitable existing assets or modeling; optional Tripo for organic generation → Blender cleanup/rig/animation → validated GLB → canonical package/provenance → vendor admission → in-game review. Specs are not ready-made provider API payloads. Read the installed pipeline's actual schemas.

Last observed: production desktop `DESKTOP-19SM9JD` was offline and the cloud host lacked the `game-dev` CLI. Recheck in your environment; these are dated observations, not permanent facts. No provider jobs were submitted. Do not invent completed assets, spend credits without an authorized budget, or downgrade the visual target because the pipeline is unavailable. Source and licensing records travel with any admitted assets.

## Architecture and useful contracts

| File | Responsibility |
| --- | --- |
| `src/simulation.js` | Authoritative match, pitch/contact, live ball, fielders, runners, AI and scoring |
| `src/rules.js` | Pure rule helpers |
| `src/main.js` | Input, HUD, audio, application loop and automatic camera selection |
| `src/scene3d.js` | Three.js scene, cameras, player instances, ball and runtime diagnostics |
| `src/art3d/player.js` | Player rig, equipment, pose/contact IK and animation |
| `src/art3d/stadium.js` | Park geometry, material treatment, crowd and scoreboard |
| `src/style.css`, `index.html` | Desktop/mobile UI |
| `tests/` | Rules and simulation regressions |
| `scripts/browser-qa*.mjs` | Ordinary smoke and explicitly separate diagnostics |
| `.github/workflows/deploy.yml` | CI checks, evidence artifacts and gated itch deployment |

`state.contact` carries the actual contact position and age, with `batterId: 'batter'`, `followThroughDuration: .24`, `runBlendStart: .12`, `runBlendDuration: .32`, and `cameraDwellDuration: .28`. The same actor changes from role B/action `followthrough` to role R/action `run`; physics does not wait for the visual blend. `contactSwingPhase` aligns presentation at impact without changing hit quality. Equipment flags are explicit.

Renderer diagnostics expose actor/model/mesh IDs, bat target/barrel distance and hand-grip error. `setFrameSubmissionEnabled(false)` and `presentFrame()` exist for sampled diagnostics only; normal gameplay submits continuously by default. Do not ship a diagnostic-only render loop as the playable game.

## Run it

Use Node 22 or newer. Python 3 is used for ZIP packaging. The game/runtime and Node tests require no npm package installation; Three.js is vendored with its license. Browser QA separately needs an official Chromium/Playwright installation appropriate to your environment.

From `project/` in the package, or the repository root:

```sh
npm run dev
# Open http://localhost:5173/ in a browser; stop the server before starting another on this port.
```

Useful independent commands:

```sh
npm test
npm run build
npm run assets:check
npm run package:itch
npm run qa:browser
npm run qa:visual
npm run qa:stalls
npm run release:check
```

Contact-only diagnostic: set `QA_SCOPE=contact` before `npm run qa:visual` (POSIX: `QA_SCOPE=contact npm run qa:visual`; PowerShell: `$env:QA_SCOPE='contact'`, then run the command). Browser checks expect the app server to be running. `release:check` currently **should fail** because approval is withheld; do not erase the gate. Build artifacts go to `dist/`, the itch ZIP to `releases/`, and QA output to `test-results/`.

Current controls: arrows aim/move; Space pitches/swings or throws to first; Q switches fielder; 1–4 throw to bases; R advances runners, F retreats; Z cycles pitches; V or Shift adds power to a keyboard swing; X uses an Arcade special; P pauses; Enter starts/replays. Touch controls appear in the UI. Use the in-game controls/README when checking context-sensitive actions.

The package's `playable-build/` is also a static HTTP-server-ready copy. Do not double-click its HTML through `file://` and diagnose module restrictions as a game failure.

## Team workflow and return package

Follow the requested delegated loop where your runtime supports agents. Give gameplay, rendering and UI authors separate file ownership; have independent QA and art review the integrated build. The author should not approve their own visual milestone. If agents are unavailable, say so and keep implementation and review passes distinct; do not invent reviewers.

Return changed source, a reproducible build, real before/after screenshots and a short playable sequence, test results with failures/blockers intact, and the next small backlog. Explain what improved in play and appearance. Update review records for the exact source you tested. Preserve the existing GitHub project and itch target, do not create replacement repos or claim unapproved public release readiness. User-approved private demo work is separate from an itch/public release.

Keep public release held until the existing approval gates pass for the same source. No credentials are included in this handoff. Use the recipient environment's configured integrations; never copy keys from logs or ask the user to paste them into chat. If you update the private demo, preserve its owner-only audience and identify which reviewed source it contains. Its Sites identity is `appgprj_6af18c3002c48191bbc654ed0caa1dd3`; the existing hosting workflow must be used if available, not guessed from that ID.

Full seasons, multiplayer, derby, long toss, career chapters, substitutions, steals, bunts, manual tag-ups, complete era rules, verified historical lineups and announcer recordings remain unfinished or future scope. Do not imply they are part of the current first-playable acceptance. Make the existing baseball loop fun and credible before expanding that backlog.
