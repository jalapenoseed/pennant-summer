# Runtime QA — round8 result and sampled contact evidence

Updated 2026-11-09. **Normal interactive smoke remains failed. Controlled-frame visual collection completed. Release approval remains withheld.** The controlled result establishes useful rendered and input evidence under an explicit test clock; it does not replace the normal scheduling gate.

## Round8 backend experiment failed

The driver-mode run reported `gpu_compositing: enabled` and `(gl=egl-angle,angle=swiftshader)`, so composition capability did change even though the renderer retained the SwiftShader name. It did not resolve the ordinary gate: real key-hold aim remained unchanged, fielding/batting captures timed out, and later context creation/browser cleanup failed. The matched diagnostic could not complete its controlled case. Contact collection timed out at the desktop release capture and mobile preimpact batch. No impact or follow-through approval follows from this run. The two available JPEG proofs independently match hashes and byte counts (277,670 bytes).

The backend experiment is closed; CI returns to its default browser mode. No further backend retries are planned.

## Contact-only sampled submission; execution pending

The contact diagnostic now disables automatic GPU submission through the renderer's explicit API while continuing every actual controlled app callback, simulation step, CPU pose, ball and camera update. It submits the current scene once at named plate/release/contact/follow-through/stride/camera checkpoints, then reads diagnostics and captures that submitted view. It does not fabricate simulation states, freeze baseball physics, change assets/resolution or extend deadlines. A batch-level assertion requires zero intermediate submissions; sampled submission timings/counters are recorded separately.

This method is explicitly labeled **controlled app frames with GPU submission on sampled views**. It can establish contact pose/identity/geometry and screenshot evidence, but cannot establish continuous rendering, animation cadence, normal input responsiveness or playable performance. Full visual mode and ordinary smoke behavior remain unchanged. Existing contact, rig identity, independent collision, hand grip, marker and camera-boundary assertions remain required. Execution is pending; no local browser was retried.

## Round7 source and evidence verified

CI run `42585350440`, job `129053730882` tested game fingerprint `85dd022e991b9fa2aa282d529521d930c816b19f41bd3fc96fcaec08cbf9faa4`. Runtime QA independently verified all three reports' 10 source-file hashes against the unchanged local game and recomputed that fingerprint. All five decoded JPEGs in `test-results/ci-round7/` match their recorded hashes and byte counts (652,940 bytes total). Integration reports 27 Node tests passed; that result remains separate from browser gates.

Normal smoke remains failed with 46 required checks unexecuted, plus two incomplete-flow markers. The matched-input diagnostic now demonstrates that automatic-RAF input can complete: real mouse Play took 2.184s, real Space took 3.903s, and the subsequent state probes completed. Its identical screenshot path timed out at 12s, while a post-failure state probe completed in 820ms. Controlled-RAF click/key took 13ms/10ms and capture 64ms. The controlled baseline metrics command timed out, so a complete paired metrics comparison is unavailable.

The collected trace summaries locate long renderer-main waits inside `GLES2::ReadPixels`/`ImplementationBase::WaitForCmd`, under compositor layer update/commit: approximately 2.16s wall time but less than 1ms thread CPU for the readback/wait events. Controlled frames show the same path at approximately 1.88s. These nested events are not additive CPU totals, and the trace does not identify the ultimate reason that the GPU-process command is slow. Raw traces remain CI artifacts; this local review verified the reports' trace summaries and metadata, not downloaded raw-trace hashes.

The contact diagnostic failed in both viewports when its real 16-frame batch exceeded the existing 10s protocol limit before contact. Only the initial desktop plate proof was obtained; release, collision, follow-through, stride and camera-transition acceptance remain unexecuted. The current evidence does not show a contact-contract failure.

## Round8 backend experiment design (result above)

The [official Chromium SwiftShader documentation](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/swiftshader.md) distinguishes its OpenGL ES driver mode, which exercises GPU-style paths, from its all-software WebGL fallback mode. The [headless GPU documentation](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/using-gpu-hardware-in-headless-chrome.md) documents `--enable-gpu` to stop forcing software rendering. That supports a targeted test of composition/readback behavior; it does not establish a fix before execution.

All three harnesses now accept `QA_GPU_MODE=swiftshader-driver`, using `--enable-gpu --use-gl=angle --use-angle=swiftshader`. Unset or `default` preserves the prior launch configuration. The shared helper records requested flags/mode, actual GPU-related flags, renderer/vendor/implementation, devices and full GPU feature status, including composition availability. A SwiftShader renderer name alone cannot distinguish the composition modes. No unsafe SwiftShader fallback flag, visual downgrade, asset/resolution change or timeout extension was added.

The normal harness now records a required capture failure as a failed assertion and then checks page health within 5s before allowing independent controls to continue. It does not mark a missing capture passed. If the outer screenshot deadline fires, or health fails, the flow still aborts and remaining checks stay unexecuted. This isolates the image requirement from input evidence without weakening the release gate.

Syntax/configuration checks passed before execution. Round8 used the same game fingerprint as round7; the observed failed result is stated above. The subsequent sampled-submission renderer API requires a fresh fingerprint and fresh evidence.

## Round003 contact harness design

The contact harness targets game fingerprint `85dd022e991b9fa2aa282d529521d930c816b19f41bd3fc96fcaec08cbf9faa4`. The round7 collection limits are stated above; the round6 results below apply only to their recorded earlier source.

`scripts/browser-qa-stalls.mjs` now compares the same real mouse-click and keyboard primitives with automatic versus controlled RAF. It separates checkpoint/log time from protocol wall time, requests explicit wall-domain performance metrics, and collects a bounded browser trace (12-second span, approximately 12MiB read cap). Resource, trace, cleanup, and operation failures remain findings. The 210-second watchdog and outer CI limit remain unchanged. Case order and cold-start/cache differences remain limitations; this is a scheduling diagnostic, not the normal smoke gate.

`QA_SCOPE=contact node scripts/browser-qa-visual.mjs` exercises the actual off-center low pitch using real aiming and swing inputs. The requested sequence covers release, preimpact, exact impact, +80/+180ms follow-through, first stride, and the automatic camera transition, with desktop and mobile impact/follow-through proofs. It checks the original incoming-pitch endpoint against both actual ball and contact records, one continuing simulation actor, retained rendered model/mesh IDs, hidden defensive marker while batting, and 1cm barrel-at-impact/left-hand grip tolerances. Physics continues during the follow-through. Bat-barrel coincidence is asserted only at impact.

Both scripts pass syntax inspection. Independent gameplay review checked fixture timing and identified the two corrected evidence gaps (renderer diagnostics source and independent impact endpoint). Normal interactive assertions remain required; only capture-failure isolation was added after round7. No release approval is claimed. Fresh source/proof hash verification must follow the backend experiment.

## Verified round 6 source and evidence

| Item | Identity / result |
| --- | --- |
| Source commit | `1dc089a92e9e040ed64f6371f6ebc6fa00896b3c` |
| CI run / job | `42580009906` / `129036244112` |
| Source fingerprint | `d2949ede07d1e7d12b4b4d866e471d69d6415d1327325ad52774baccc76f4d4c` |
| Browser | Chrome `151.0.7922.34` |
| Reported graphics backend | ANGLE / Vulkan / SwiftShader Device (Subzero), driver 5.0.0 |
| Node simulation suite | **23 tests passed** in this CI round; separate from browser evidence |
| Normal smoke | **Failed:** 11 recorded checks, 2 failures, 46 required checks not run |
| Controlled visual diagnostic | **Completed:** 19 checks passed, no reported errors, all 7 requested proofs captured |

Runtime QA independently compared both reports' **10 source-file SHA-256 hashes** with the frozen local implementation and with each other. All match. Recomputing the release fingerprint from sorted source paths and bytes produced the value above. All **9 decoded JPEGs**, totaling **1,151,541 bytes**, match both their report entries and `proofs.json` in hash and byte length.

Evidence is retained in `test-results/ci-round6/`:

- `report.json`: normal interactive smoke, including exact failures and `notRun` lists.
- `diagnostic-report.json`: controlled-frame method, actual frame states, timing samples, graphics metadata, and explicit `interactiveSmoke.status: not-run`.
- `proofs.json`: the nine proof hashes and byte counts.
- Two normal failure captures and seven `controlled-*` JPEGs: desktop title, settled plate, static fielding composition, pre-contact swing, first live frame after contact, genuine live-ball automatic camera, and mobile settled plate.

The Node suite's 23 passes are not a browser pass. Likewise, successful capture or absence of console errors does not certify responsive normal gameplay, complete innings, final art acceptance, or physical mobile performance.

## Normal scheduling: failure reproduced

The normal smoke finished in **89.8 seconds** and reproduced the earlier two failure classes. Both flows remained incomplete.

| Viewport | Startup to QA hook | Exact failure | Subsequent failure capture, including stats read |
| --- | ---: | --- | ---: |
| Desktop 1440×900 | 13.662 s | Title screenshot exceeded 15 seconds after fonts loaded. | 16.616 s |
| Mobile landscape 844×390 | 9.030 s | `#play` locator click exceeded 10 seconds after the element resolved, passed visibility/enabled/stability checks, and scrolled into view. | 14.608 s |

No uncaught JavaScript exceptions, console errors, failed requests, or HTTP failures were recorded in either limited flow. The 46 unexecuted checks include normal keyboard/touch aim and projected direction, camera focus release, selected-pitch launch, Historical/Arcade behavior, pause/resume, sound, team selection, layout and intended normal proof views. They remain unexecuted, not passed.

The top-level `report.notRun` array has **48 entries: 46 required check names plus 2 smoke-flow-incomplete marker entries**. The marker entries are not two additional assertions.

The normal failure frames reported 152–154 draw calls, about 398,000 submitted triangles, and 10 allocated player models. These are workload counters from specific captured frames; they do not describe achieved FPS or whole-system rendering cost.

## Controlled scheduling: what completed

The separate diagnostic intercepts the app's RAF scheduling before load, then advances the actual queued callback with explicit timestamps. It leaves the real renderer and simulation intact. Real mouse input enters the game; real keyboard input aims and swings. No ball, runner or contact state is fabricated.

All seven planned visual proofs were captured. The actual seeded swing produced contact quality **0.9455**, then a live ground ball and one runner. The live-ball proof records a real ball at approximately `(0.550, 0.269, 9.014)` metres in the automatic fielding view. The pre-contact proof is labeled honestly; the next proof is the first live frame, not a claim of a continuous follow-through animation. That earlier engine hid the batter as it became a runner; round003 changes require fresh evidence.

Controlled menu mouse clicks completed in **7–81ms on desktop** and **15ms in the emulated mobile context**. Startup before the first manually rendered frame took 720ms and 685ms respectively. Capture calls took **1.163–7.922 seconds**. The whole controlled diagnostic took **173.7 seconds**, so it succeeded within its bound but was not generally fast.

This does not isolate RAF scheduling as the cause of the normal failure: the diagnostic uses direct `mouse.click` on a measured DOM position while normal smoke uses `locator.click` with its actionability/completion behavior. Both scheduling and interaction method differ. The same-input comparison described below is still needed.

## Timing interpretation and scope

| Controlled measurement | Desktop | Mobile |
| --- | ---: | ---: |
| Actual app callbacks advanced | 91 | 3 |
| Sum of synchronous callback wall time | 898.4ms | 446.6ms |
| First callback wall time | 458.6ms | 420.9ms |
| Mean callback time after first | 4.887ms | 12.850ms |
| Median callback wall time | 3.5ms | 16.6ms |
| Sum of reported host round trips | 136.150s | 1.621s |
| CDP measurement interval (`Timestamp` delta) | 165.784s | 5.529s |
| `TaskDuration` delta | 165.147s | 5.445s |
| `TaskOtherDuration` delta | 163.977s | 4.965s |
| `ThreadTime` delta | 0.827s | 0.264s |
| `ProcessTime` delta | 2.620s | 0.470s |
| `DevToolsCommandDuration` delta | 1.082s | 0.468s |
| `ScriptDuration` delta | 0.063s | 0.005s |
| Layout + style duration deltas | 0.026s | 0.007s |

**Correction to the earlier “CPU counters” shorthand:** these duration fields must not all be described as CPU consumption. The harness did not request the `threadTicks` collection domain. The [official Performance protocol](https://chromedevtools.github.io/devtools-protocol/tot/Performance/#method-enable) distinguishes `timeTicks` and `threadTicks`. Here, the separate thread/process counters and measured callbacks are far smaller than the task-duration interval. It is incorrect to say the game consumed 165 seconds of app JavaScript CPU.

The callback timers cover synchronous JavaScript plus synchronous renderer/driver submission waits. They exclude asynchronous GPU completion. `TaskOtherDuration` is unattributed residual task duration, not a GPU timer. The renderer process counters also do not measure every browser/compositor/GPU-process cost. These quantities have different scopes and must not be added together or inverted into FPS.

The recorded `hostRoundTripMs` begins **before the diagnostic writes its checkpoint and phase log**, so its 136-second desktop sum includes Node logging/file work as well as protocol transit, browser scheduling and evaluation. It is not a clean measurement of CDP latency. That instrumentation scope is now explicit; it must be separated before attributing the gap.

The long-task observer recorded desktop tasks of 408ms and 71ms, and one mobile task of 317ms. The first callback/render submission is visibly expensive. Later instrumented callbacks are much shorter, while large waits remain elsewhere. That is evidence against blaming repeated simulation/HUD JavaScript computation alone. It does not prove that layout, the browser, or the graphics driver is harmless in other phases.

## Diagnosis supported by this round

The app can construct the scene, receive real input, produce a correctly timed hit and advance a real batted ball when app frame delivery is controlled. The normal automatic loop still fails the required screenshot/click flow on this CI host. The largest unexplained elapsed time lies outside the measured app callback and its small recorded layout/style totals.

SwiftShader is confirmed as the backend. This makes software rendering, asynchronous submission/readback, compositor synchronization and contention plausible investigations, **not established causes**. The current data cannot distinguish those paths from protocol/actionability waits or diagnostic checkpoint overhead. No graphics downgrade, timeout increase, or final performance claim follows from these counters.

## Next bounded action

1. **Separate the measurement boundaries before changing product code.** For one no-op evaluation, one actual frame, and one quiet screenshot, record checkpoint/log duration separately from protocol-send-to-result duration and browser callback time. Collect a short browser trace spanning the renderer thread, compositor and GPU process, with wall and thread CPU timing kept distinct. Keep the existing time limits.
2. **Run a same-source, same-input A/B.** Use the identical mouse-click primitive and viewport with automatic RAF and controlled RAF. If needed, compare locator click separately. This removes the present two-variable comparison and identifies whether the delay starts at command delivery, actionability, frame execution, or frame presentation/readback.
3. **Change only the path implicated by that trace.** If frame presentation/submission waits dominate, test a render-cadence or platform/backend change while holding visual assets and resolution constant. If locator/actionability waits dominate, correct test synchronization or the observed UI behavior. Do not replace the required normal smoke with controlled capture.
4. **Retest the ordinary game on the intended environment.** A permitted hardware-accelerated desktop and physical mobile Safari should establish target-device responsiveness, while CI retains its separately labeled backend results. Browser, gameplay and art acceptance must still match the same source fingerprint before release.

The round 6 evidence review made no source changes or browser retries. Round003 harness preparation is recorded separately above.

## Harness and prior evidence

The normal harness retains real interaction assertions, explicit missing-check failure, periodic report checkpoints, a 210-second watchdog and bounded cleanup. CI adds a 240-second TERM limit with a 10-second kill grace. The controlled diagnostic has its own output directory and `kind: controlled-frame-visual`; status `completed` must never be promoted to interactive `passed`.

Both harnesses save one JPEG per selected view and reuse those exact bytes in optional `PENNANT_QA_JPEG_*` log chunks. `QA_LOG_REPORT=1` emits the corresponding structured report. `QA_BROWSER_PATH`, `PLAYWRIGHT_MODULE` and `QA_BASE_URL` select an existing permitted test environment.

Local Chromium launch remains blocked by the execution host's socket policy; escalation was rejected. Shared-browser file navigation was also rejected by protocol policy. Neither restriction was bypassed. This round's browser evidence came from private GitHub Actions. Three.js 0.187.0 remains vendored with its MIT license and verified package/file integrity.

Earlier rounds remain historical evidence: round 3 returned four hash-verified partial images before cancellation; round 5 matched fingerprint `5503a3a92074b2e1fc75f4baeb4e410a4f57cd5371fade99b35f9afad3b78fa3`, with two verified failure frames and a then-current 19-test Node pass. Those older captures do not validate the current source. Previously returned visibility, zero-delta animation and rules-label defects received source or captured fixes, but the normal interaction gate is still open.
