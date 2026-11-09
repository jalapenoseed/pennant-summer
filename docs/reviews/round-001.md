# Round 001: restore the 3D baseball direction

Date: 2026-11-09. Lead integrated four delegated positions: gameplay, 3D rendering, independent art direction and independent runtime QA. Ownership and repeat-review rules are in `docs/AGENT-LOOP.md`.

## Implemented

- Renderer-independent seeded baseball engine: nine defenders, batting, pitching, live ball flight/rolling, throws, runner advance/retreat, opposing AI, three innings, extras and walk-offs.
- Actual 3D park, articulated original players, scoreboard, selectable cameras, desktop controls and mobile controls.
- Historical/Arcade selection, two selectable clubs, pitch selection, contact/power swings and bounded arcade energy.
- Independent visual criteria, real-browser smoke/evidence script, pinned Three.js provenance, and a release gate tied to the source fingerprint.

## Review and repair ledger

| Reviewer | Finding | Repair | Evidence state |
| --- | --- | --- | --- |
| Runtime QA / lead | Original batter remained visible after becoming a runner | Renderer respects the hidden flag | Source checked; browser proof required |
| Runtime QA / lead | Pausing still advanced animation | Preserve explicit zero delta time | Source checked; browser regression included |
| Lead / gameplay / rendering | Home-run boundary differed from visible fence | Shared field radius and wall height | Shared constants verified |
| Gameplay | Runner overtaking could collapse occupied bases | Preserve runner order and base destinations | 30 seeded loaded-base conservation cases pass |
| Runtime QA | First browser smoke timed out despite a rendered scene | Rendering optimization plus explicit startup/capture timings | First failed report and four verified images retained; revised run pending |
| Art direction | Small touch controls, unsafe notch offsets and ambiguous count | 48px controls, safe-area positioning, explicit B/S labels | Source checked; new captures required |
| Gameplay integration | No mobile power swing or pitch selection; camera menu held keyboard focus | Power and pitch controls; release camera focus on change | Focused browser regressions added |
| Rendering / lead | High scene cost and retained transient runner models | Batched skinned players, lower distant geometry, selective shadows and disposal | Static budgets checked; actual browser counters required |
| Rendering | Bat did not meet the pitch height | Two-handed pose adjustment to the contact point | Pose calculation checked; motion evidence required |

## Validation

All 19 Node tests pass after integration: seven original rule checks plus twelve deterministic simulation tests. Package build passes with the exact Three.js files checked against their provenance hashes. No canonical external asset packages have been admitted.

Local Chromium was blocked by host permissions. Shared-browser file navigation was also disallowed. Neither restriction was bypassed. The authorized GitHub review workflow successfully launched official Chromium and rendered the game; its first smoke run failed its startup wait. That failure is not a rendering pass or a device-performance measurement.

## Release disposition

The first actual screenshot review failed the visual target: toy-like player silhouettes, flat surfaces, obstructing roof and a clipped rules label. Corrections were returned to the rendering owner. The next pass improves surfaces, camera clearance, athletic poses and silhouette; reverses the world/screen input mismatch; and contains the rules label. A bounded 210-second browser harness with a 240-second outer deadline replaces the overlong capture loop. This remains an engineering build under independent visual review. Keep PR #3 in draft and keep the itch release gate closed until the recorded source passes the required checks. Test success alone cannot approve the art target.

The full first-playable milestone is unfinished: substitutions, verified historical lineups, fuller baseball rules, announcer recordings, physical mobile validation and complete visual/motion acceptance remain open. Career and full-season modes follow the baseball foundation.

## Resume

Inspect the latest CI report and actual images first. Return concrete failed gates to the owning position, apply a bounded fix, and repeat the affected checks. Use the preserved concept boards as the visual target. Do not restart from the rejected 2D preview or call procedural engineering art production-approved.


## Final session evidence

Reviewed game-source commit: `88544b23180831643cff55d88d72d0f7ad75eceb`.
Source fingerprint: `5503a3a92074b2e1fc75f4baeb4e410a4f57cd5371fade99b35f9afad3b78fa3`.
[Final CI run](https://github.com/jalapenoseed/pennant-summer/actions/runs/42577124953).

- All 19 Node tests and HTML5 package build passed.
- Browser smoke **failed**: desktop screenshot exceeded 15s; mobile Play interaction exceeded 10s. The report explicitly lists the unexecuted assertions. No interactive pass is claimed.
- The bounded harness returned failure evidence and completed, instead of leaving the review hanging. Two returned images were hash-checked against CI proof records.
- Desktop captured 206 draw calls/464,181 triangles; mobile 209/464,253, with 10 allocated players. These are rendering counters, not frame-rate or device-performance approval.
- Visible corrections: clay/turf surface detail, rounded infield apron and a contained horizontal rules badge. Stable hero, corrected live-fielding view and motion evidence remain missing. The mobile failure frame may be during its camera transition.

## Next owned tasks

1. Runtime QA + rendering: diagnose the browser responsiveness bottleneck on a permitted host. Preserve failed interactive checks; a controlled-frame visual diagnostic must be labeled separately.
2. Art production + rendering: complete the principal character asset pass against the approved board. Existing code-authored figures remain engineering assets. Resume the established production pipeline when its host is available.
3. Art director: review stable batting/pitching views, a real live-fielding play and a release/contact sequence. Recheck camera obstruction and adult silhouettes on the actual new frames.
4. Gameplay: complete remaining first-playable rule/input features and play a full match on desktop and physical mobile before calling the milestone complete.

The loop is saved and resumable. No agents are promised to run indefinitely after this active work session; GitHub checks run when code is pushed. Itch remains held by the failed independent gates.
