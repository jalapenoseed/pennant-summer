# Build, review, fix, repeat

## Roles and ownership

| Position | Owns | Produces | Independent check |
| --- | --- | --- | --- |
| Lead / integrator | UI, controls, build, repository, release | Integrated review build and next round backlog | QA + art director |
| Gameplay engineer | `src/simulation.js`, simulation tests | Seeded baseball state machine, opposing AI and rule fixes | Runtime QA and lead review |
| 3D rendering engineer | `src/scene3d.js`, `src/art3d/` | Players, park, lighting, animation, cameras | Art director evaluates captured frames |
| Art director | `docs/reviews/art-direction.md` | Concrete defects with severity and acceptance criteria | Actual game captures, never source code alone |
| Runtime QA engineer | `src/vendor/`, browser QA scripts and report | Reproducible desktop/mobile checks, error logs, provenance | Lead verifies report scope and blockers |

The lead may appoint a historical research or asset-production agent for a later round. Paid asset work requires a known authorized budget; an unavailable production host is a blocker, not permission to install a substitute provider.

## One round

1. Read previous evidence and select a bounded playable objective. Assign files and state/API contracts.
2. Build in parallel. Report contract changes immediately. Keep gameplay independent of rendering.
3. Integrate and run Node tests, asset admission checks, and the HTML5 build.
4. Run the real browser gate and capture batting, pitching, fielding, park overview and player detail, at desktop and phone sizes. Record source fingerprints. Viewport emulation does not substitute for a physical iPhone performance test.
5. QA and art direction report **pass**, **fail**, or **blocked**, with reproducible evidence. Missing evidence is never a pass.
6. Return concrete failures to their authors. Apply fixes, then repeat only the affected checks plus the integration smoke check.
7. Save the result in a review branch. Release to itch only when `release-status.json` gates pass for the same source fingerprint. Preserve failed and blocked findings in the backlog.

## First active round: 3D baseball foundation

- Replace the rejected 2D canvas presentation with an actual 3D field and articulated players.
- Move game state into a deterministic engine with nine fielders, live balls, throws and runner movement.
- Connect both playable teams, Historical/Arcade, keyboard and touch input.
- Review the actual scene against the concept, then fix the highest-impact visual defects.
- Keep shortened exhibition, simplified rules, and unverified roster status explicit.

## Completion and continuation

The loop runs while an authorized work session is active. This file is a resumable process, not a background service or an assertion that agents run after the session ends. Each handoff records the latest commit, completed evidence, remaining blockers and next concrete tasks. Resume that state rather than rebuilding the project from scratch.

No endless blind retries: after two unsuccessful fixes to the same defect, diagnose the cause and change the implementation or record a precise blocker. A blocked release does not prevent independently useful gameplay, art, test, or documentation work.

## Commands

```sh
npm test
npm run build
npm run qa:browser
npm run qa:visual
QA_SCOPE=contact npm run qa:visual
npm run qa:stalls
npm run package:itch
npm run release:check
```

The browser script needs a permitted Chromium/Playwright host. `QA_BROWSER_PATH` selects an installed official browser; `PLAYWRIGHT_MODULE` optionally selects the installed package. Default game URL is `http://127.0.0.1:5173/`. Start it with `npm run dev`. Browser evidence goes to ignored `test-results/`; review findings go in `docs/reviews/`.

`qa:visual` is a separate controlled-frame diagnostic: it drives actual application callbacks with explicit timestamps and uses real DOM input. Its images can support art review; its completion cannot approve autonomous frame scheduling, interactive responsiveness or physical-device performance. CI runs both suites and preserves separate artifacts. The contact scope advances actual simulation, scene poses and camera on every controlled callback while submitting GPU frames only at named samples. Counters verify that intermediate steps submit no frames and each sample submits one. The game keeps normal continuous submission by default; sampled evidence cannot approve continuous motion.

`qa:stalls` is a bounded matched-input diagnostic. Its normal and controlled cases use the same real mouse/keyboard methods, and it separates browser command time from report-write time. Traces preserve their collection limits. This diagnostic also cannot replace the ordinary smoke gate.
