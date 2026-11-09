# Round 003 — contact continuity and bounded rendering evidence

2026-11-09. Working title: Pennant Summer — The Ray Culp Story.

## Delivered behavior

The outgoing hit now begins at the actual incoming pitch endpoint, including off-center and low pitches. The previous generic contact reset is removed. The same hitter, model and skinned mesh remain visible through impact, follow-through and the transition to a runner. Both hands stay on the bat handle, the barrel reaches the contact target, and the bat is unequipped as the running pose begins.

The automatic plate camera stays for 280 ms after impact before cutting to live fielding. Ball movement, runners, defensive AI and input continue during this presentation interval. The hitter's visual root and pose blend into the physically moving runner; no second runner or duplicate actor is created. An opposing AI fielder no longer receives the player's selection marker during batting.

The ordinary browser gate retains its deadlines and failed assertions. A timed-out screenshot can be recorded separately if the page remains healthy, allowing independent controls to be attempted. A matched-input diagnostic now compares the same real mouse and keyboard methods under automatic and controlled scheduling, records report-write time separately, and preserves bounded browser traces.

The contact diagnostic advances real simulation and CPU scene poses on each controlled application callback, then submits GPU frames only at named samples. It asserts zero intermediate GPU submissions and one submission per sample. Normal gameplay still submits frames continuously by default. These samples are actual application images; they are not evidence of continuous animation or responsive real-time play.

## Exact evidence

| Item | Result |
| --- | --- |
| Reviewed source commit | `de8398f7355ea3eef3dc232627ebca75ea507926` |
| Source fingerprint | `00a5e1b1ccc8f94ea910d0f159badd415d941269ef9373b933fa1e5233b03bda` |
| CI | https://github.com/jalapenoseed/pennant-summer/actions/runs/42588327866 |
| Local and CI Node tests | 27 passed |
| Asset admission and HTML5 packaging | Passed; zero external model packages admitted |
| Ordinary desktop/mobile browser smoke | Failed: desktop outer 16-second capture deadline and mobile Play locator 10-second timeout |
| Ordinary checks | 11 recorded, 3 failed; 45 required checks not run plus 2 incomplete-flow markers |
| Matched-input stall diagnostic | Completed with findings; not interactive approval |
| Sampled contact diagnostic | Completed: 70 assertions passed, 10 actual screenshots, zero reported errors |
| Independent source/proof verification | All three reports' ten source hashes match; all 12 JPEG hashes and byte lengths verified; controlled trace verified |
| Art review | Contact reset and instant actor replacement fixed in the sampled case; visual milestone held |
| Release | Held; itch not updated |

The ten contact images cover desktop plate, release, pre-impact, exact impact, +80 ms, +180 ms, first stride and live field, plus mobile impact and +180 ms. Assertions independently compare the incoming endpoint with outgoing ball/contact records, follow stable actor/model/mesh IDs, use a 1 cm bat/grip tolerance, check moving ball and runners, equipment release, and the camera boundary at 275/285 ms. Mobile uses viewport emulation, not a physical iPhone.

CI preserves `browser-qa-evidence`, `browser-stall-diagnostics`, `controlled-frame-visual-evidence` and `pennant-summer-html5`. Exact artifact IDs, source hashes and image checksums are in `round-003-evidence.json`. Retrieved evidence is in ignored `test-results/ci-round9/`.

## Findings and limits

Earlier matched traces in this round observed multi-second WebGL readback/command waits with much smaller JavaScript callback time. Report writes took milliseconds. This locates an immediate wait, not the ultimate GPU-process cause or target-device performance. A documented alternate SwiftShader driver configuration did not resolve the failures and was reverted in CI; ordinary browser readiness remains unverified.

Independent art review confirms the exact low/off-center impact and continuous hitter identity in the sampled sequence. The catcher rises into the foreground during follow-through and obscures the hitter's torso, hands and weight transfer on desktop and mobile. The rigid sleeve/pelvis forms, character detail and schematic stadium materials remain below the concept target. These are engineering models, not accepted principal art. Sampled frames cannot close continuous-motion acceptance.

The production desktop was rechecked and remains offline; the current cloud host lacks the canonical game-dev CLI. No provider credits were spent and no canonical character models were produced or admitted. Work on the existing source continues without representing that asset pipeline as available.

## Next bounded work

| Owner | Task | Acceptance evidence |
| --- | --- | --- |
| Art + rendering | Separate hitter and catcher silhouettes. First compare a bounded crouch-through-dwell presentation that blends into the actual field/run pose while preserving catcher root movement; assess framing if overlap remains. | Matching impact, +80/+180 ms and first-stride captures at desktop/mobile sizes, including a manually locked plate camera; then continuous motion review on a usable browser host. |
| Asset production + art | Produce the first authored principal player and vintage kit through the established pipeline when the production environment is available. | Model admission/provenance, close and gameplay-scale views, independent art review. |
| Runtime QA | Complete ordinary desktop/mobile input and rendering checks on a usable browser host; investigate the recorded GPU waits without weakening the gate. | Normal smoke completion, bounded frame/input measurements, then physical mobile verification. |
| Gameplay | Continue missing full-baseball milestone work after the visual/contact foundation: substitutions, steals/bunts/tag-ups and verified historical lineups. | Meaningful rules regressions and complete three-inning interactive play. |

This is a saved review checkpoint. The delegated loop resumes from these findings during the next active work session; it is not a background service.
