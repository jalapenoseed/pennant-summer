# Round 002 — settled cameras, inning scoring and visual evidence

2026-11-09. Working title: Pennant Summer — The Ray Culp Story.

## Delivered source

- Broadcast cameras cut directly to their authored view on the first frame and when modes change. Field tracking remains smooth within the field view; the roof no longer blocks the diamond.
- Player geometry has a continuous pelvis garment, more angular facial planes and revised batting/pitching poses. These are bounded improvements to engineering art, not accepted final characters.
- The stadium board and final scorecard now show real inning-by-inning runs and R/H/E totals, including extras, unplayed halves and skipped home halves. Errors remain explicitly unimplemented.
- A scoring bug is fixed: a non-home-run walk-off stops crediting runs once the winning run scores. A walk-off home run still credits every entitled runner.
- The UI caches its elements and only writes changed text/style values. Identical paused render frames are skipped; quiet shadow updates are reduced. No frame-rate improvement is claimed without appropriate measurements.
- A separate controlled-frame diagnostic captures actual application frames and real menu/keyboard input while advancing the application's RAF clock explicitly. It does not replace interactive smoke.

## Exact evidence

| Item | Result |
| --- | --- |
| Reviewed source commit | `1dc089a92e9e040ed64f6371f6ebc6fa00896b3c` |
| Source fingerprint | `d2949ede07d1e7d12b4b4d866e471d69d6415d1327325ad52774baccc76f4d4c` |
| CI | https://github.com/jalapenoseed/pennant-summer/actions/runs/42580009906 |
| Local and CI Node tests | 23 passed |
| Asset admission and HTML5 packaging | Passed; zero external model packages admitted |
| Normal desktop/mobile browser smoke | Failed: screenshot/input timing limits; 46 required checks not executed |
| Controlled-frame diagnostic | Completed: 19 checks, seven actual screenshots, no reported errors |
| Source/proof verification | Both reports' ten source hashes match; all nine JPEG hashes and byte lengths verified independently |
| Independent art review | Partial progress; milestone not approved |
| Release | Held; itch not updated |

CI artifacts `browser-qa-evidence`, `controlled-frame-visual-evidence` and `pennant-summer-html5` retain the reports, images and packaged build. Retrieved evidence is in ignored `test-results/ci-round6/`. The two ordinary-smoke failure images and seven controlled images are different evidence categories.

The controlled desktop sequence includes the actual pre-contact pose, first live ball and automatic field camera. It found a presentation defect: the batter disappears immediately when the runner appears, with no follow-through; the ball is also reset to a generic contact point. The sequence proves these state transitions exist, not that the game animates smoothly under normal scheduling.

The test runner reports SwiftShader software rendering. Controlled callback time is small relative to task wall time, but that does not establish a GPU cause. Host round-trip measurements also include checkpoint/logging overhead, and normal versus controlled tests use different click methods. See the independent runtime review before drawing performance conclusions.

## Next bounded work

| Owner | Task | Acceptance evidence |
| --- | --- | --- |
| Gameplay + rendering | Preserve the resolved pitch contact position; present a short continuous swing/follow-through before the same hitter transitions to running; coordinate automatic camera dwell. | Actual frames before contact, at collision, follow-through and first running stride; regression checks for ball/runner conservation and hit outcomes. |
| Art + rendering | Produce and admit the first authored principal player through the established asset pipeline; compare it at gameplay scale. Resolve seams, generic body forms and equipment detail. | Real close and plate views, source/licensing admission records and independent art approval. |
| Runtime QA | Compare identical input methods on the same source with autonomous versus controlled RAF; separate checkpoint time from browser command time and record a browser trace. | Bounded trace/report locating delays without silently relaxing checks; then complete normal desktop/mobile smoke. |
| Lead | Integrate only reviewed changes, keep title provisional, maintain exact-source release gates. | Current review records and source-matching checks before an itch update. |

The production workstation `DESKTOP-19SM9JD` was rechecked and remains offline. The current cloud host lacks the canonical game-dev CLI. No paid provider jobs were launched and no substitute asset pipeline was represented as completed. This is a saved development checkpoint, not a claim that agents continue running after the active session.
