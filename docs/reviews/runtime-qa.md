# Runtime QA — final round9 evidence

Updated 2026-11-09. **Ordinary interactive smoke remains failed. The separate sampled contact diagnostic completed all 70 checks and captured all 10 planned views. Release approval remains withheld.** Sampled frames establish contact-state and rendered-pose evidence, not continuous animation, responsive gameplay or target-device performance.

## Verified source and evidence

| Item | Identity / result |
| --- | --- |
| Source commit | `de8398f7355ea3eef3dc232627ebca75ea507926` |
| CI run | `42588327866` |
| Source fingerprint | `00a5e1b1ccc8f94ea910d0f159badd415d941269ef9373b933fa1e5233b03bda` |
| Browser configuration | Default mode; SwiftShader renderer; `gpu_compositing: disabled_software` |
| Node simulation checks | Integration reports **27 tests passed**; separate from browser acceptance |
| Ordinary smoke | **Failed:** 11 recorded checks, 3 failures; 45 required assertions not run |
| Matched-input diagnostic | **Completed with findings:** automatic screenshot failure, incomplete automatic trace, controlled baseline-metrics timeout |
| Sampled contact diagnostic | **Completed:** 70/70 checks passed, no errors, 10/10 requested proofs |

Runtime QA independently compared each of the three archive reports' **10 source-file SHA-256 hashes** with the frozen local source. All 30 comparisons match, and recomputing the sorted-path/source-byte fingerprint produces the value above. All **12 JPEG artifacts**, totaling **1,603,976 bytes**, match their report hashes and byte lengths: one ordinary failure capture, one matched-input controlled capture and ten contact captures. The downloaded controlled trace also matches its recorded SHA-256 and 5,997,448-byte length. The automatic trace was not successfully collected; no matching trace artifact is claimed.

Authoritative extracted evidence is under `test-results/ci-round9/`:

- `browser-qa-evidence/report.json`
- `browser-stall-diagnostics/stall-report.json` and `controlled-trace.json`
- `controlled-frame-visual-evidence/browser-visual-contact/diagnostic-report.json` and the ten `contact-*.jpg` files

The final independent review changed only this document. Source, harnesses and renderer remain frozen; no local browser or further backend retry was performed.

## Ordinary smoke: exact remaining blockers

The normal run completed in 82 seconds. The desktop title capture reached its **outer 16-second deadline**. Because that deadline does not establish that the underlying screenshot command was canceled, the harness correctly did not reuse the page for control assertions. Its subsequent failure capture also timed out. The mobile Play locator reached its **10-second timeout** after resolving the button, passing visibility/enabled/stability checks and scrolling into view.

The three failed recorded checks are the desktop title capture and the two viewport flow-completion markers. The top-level `notRun` list has **47 entries: 45 required assertions plus two incomplete-flow markers**, not 47 additional assertions. The required omissions include ordinary keyboard/touch aim, projected aim direction, selected-pitch launch, camera focus release, Historical/Arcade behavior, pause/resume, sound, team selection, layout and requested gameplay screenshots. They remain unexecuted, not passed.

No uncaught page exceptions, console errors, failed requests or HTTP failures were recorded in the limited flows. Absence of errors does not establish that normal controls or continuous gameplay work. A screenshot failure is independently recorded as failed when a usable page can be established; this round's outer desktop deadline prevented that recovery path.

## Matched input: useful evidence with explicit gaps

The diagnostic uses the same real mouse-click primitive and Space key in automatic and controlled RAF cases. The automatic case entered the game (`playing: true`, menu hidden, phase `ready`) and then launched a pitch (`phase: pitch`, pitch count 1). Mouse Play took **2.116 seconds** and Space took **3.662 seconds**. Its screenshot timed out at **12 seconds**, while the next state probe completed in 1.092 seconds. Thus a failed screenshot is not, by itself, proof of failed input delivery.

The controlled case's click/key completed in **17ms/3ms**, and its screenshot completed in **69ms**. This remains a diagnostic comparison, not a pass of the ordinary locator/touch assertions. Case order and cache effects are not eliminated. The controlled baseline metrics call exceeded 5 seconds, so a complete paired metrics comparison is unavailable. Automatic trace completion also exceeded 5 seconds; the report correctly marks that trace coverage incomplete.

The verified controlled trace retains a long renderer-main `GLES2::ReadPixels` interval of **1.861 seconds wall time / 1.163ms thread CPU**, with a nested command wait of **1.860 seconds / 0.458ms thread CPU**, under compositor layer update/commit. These nested durations cannot be summed into CPU usage. This localizes an expensive readback/synchronization path; it does not establish the ultimate GPU-process cause. The app callback timers also exclude asynchronous GPU completion and must not be inverted into FPS.

## Sampled contact: what was independently confirmed

The actual controlled app callbacks advance the simulation, input handling, CPU scene poses, ball and camera. Automatic GPU submission is disabled only for this diagnostic. The renderer submits the already-updated scene once at each named checkpoint, after which the test reads pose diagnostics and captures the view. No simulation state or contact result is fabricated.

Each viewport advanced **87 actual app callbacks across 30 batches**, with **zero GPU submissions inside those batches** and **exactly one submission at each of ten sampled checkpoints**. The full collection took 36.2 seconds. Desktop captures retain 1440×900 CSS dimensions; the emulated mobile viewport retains 844×390 CSS dimensions. Assets, shadows, resolution policy and deadlines were unchanged.

Runtime QA independently recalculated the following from the report values, rather than relying only on its `pass` labels:

| Evidence | Observed result |
| --- | --- |
| Original pitch endpoint and actual impact | Incoming aim predicts `(-0.585, 0.5742076328909024, 0)`; actual ball, contact position and persisted origin agree within 1µm at contact age 0 |
| Barrel contact | Rendered barrel-to-target distance approximately `5.66e-16m`, below the 1cm threshold |
| Bat grip | Equipped-bat left-hand errors stay below 1cm through preimpact and follow-through |
| Actor retention | The same non-null rendered model and mesh IDs persist from preimpact through impact, +80/+180ms, first stride and live field in each viewport |
| Impact continuity | Rendered root/yaw remain continuous; only one visible simulation actor is present |
| Live physics during follow-through | At +80ms, the runner has advanced approximately 0.01995 base-path progress and the ball has moved to `z≈2.533m` |
| Bat-to-run transition | At +260ms the same actor is role R/action run, bat equipment is off and running blend has begun |
| Selection marker | Hidden in all checked human batting/contact views |
| Automatic camera dwell | Plate at +275ms; field at +285ms; real moving play remains visible at +400ms |

All ten planned proofs are present: desktop plate, release, preimpact, exact impact, +80ms, +180ms, first stride and live field; mobile impact and +180ms. The desktop impact and mobile follow-through images were also visually inspected as actual rendered game frames. Art acceptance remains a separate review; numeric contact correctness does not guarantee a readable composition or good animation cadence.

The contact diagnostic is explicitly labeled **controlled app frames with GPU submission on sampled views**. Its callback totals exclude intermediate GPU submission by design. Those timings cannot establish ordinary frame rate, responsiveness, continuous animation, complete innings or physical mobile Safari behavior.

## Prior experiment and next acceptance work

Round7 independently verified the same long readback/wait path and successful real automatic input, but its 16-frame contact batch timed out before impact. Round8 tested SwiftShader driver mode using documented Chromium driver/headless flags. It reported `gpu_compositing: enabled`, yet ordinary aiming/captures and cleanup still failed. That backend experiment is closed; the final run returned to the default configuration. A SwiftShader renderer name alone was never treated as proof of composition mode.

The [Chromium SwiftShader documentation](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/swiftshader.md) distinguishes driver mode from the all-software WebGL fallback, and the [headless GPU documentation](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/using-gpu-hardware-in-headless-chrome.md) explains the relevant headless behavior. They justified the bounded experiment, not a claim that it succeeded. No unsafe fallback flags, graphics downgrade or longer timeout was used.

The next acceptance step is an ordinary continuous playtest and the unchanged interactive gate in a permitted target environment, with real desktop input and physical mobile controls. The unresolved software-CI readback path should remain separately labeled, with a focused reproducible case if investigated further. No further blind backend retries are planned. Do not substitute the sampled contact result for the failed ordinary gate or publish it as a performance pass.

Earlier round6 evidence remains historical: 23 Node tests passed and 19 controlled visual checks completed for fingerprint `d2949ede07d1e7d12b4b4d866e471d69d6415d1327325ad52774baccc76f4d4c`; ordinary smoke failed there too. Those older results do not validate the final source. Local Chromium execution and shared-browser file navigation remain blocked by their respective host/protocol restrictions; neither restriction was bypassed.
