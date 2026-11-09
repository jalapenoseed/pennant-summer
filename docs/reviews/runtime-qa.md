# Runtime QA — reviewed evidence and round 2 diagnostics

Updated 2026-11-09. **Browser smoke: failed. Release approval: withheld.** Real 3D frames were captured and source identity was verified, but desktop and mobile interaction flows did not complete. Node simulation checks are separate evidence.

## Round 2 controlled-frame diagnostic

Implemented `scripts/browser-qa-visual.mjs`; syntax checked, but **not yet executed in a browser**. The previously failed interactive smoke remains unchanged and authoritative for its own source snapshot. This diagnostic must never replace that gate.

Before the app loads, the diagnostic queues its actual `requestAnimationFrame` callbacks instead of scheduling them autonomously. It then invokes those callbacks with explicit 1–40ms timestamps. It uses real Playwright mouse clicks on menu buttons and real keyboard input to aim and swing; it does not fabricate simulation state or replace the renderer. The seeded input sequence was separately exercised against the Node simulation and produces actual contact and a live ground ball; that fixture check is not browser evidence.

Planned proofs are desktop title, settled plate, static fielding composition, pre-contact swing, first live frame after contact, genuine batted-ball play using the automatic fielding camera, and a settled mobile plate view. The pre-contact image is explicitly labeled. The current engine hides the batter immediately at the pitch-to-live transition, so the diagnostic does not claim to capture a continuous follow-through pose that the simulation does not provide.

The output is `test-results/browser-visual/diagnostic-report.json`, with `kind: controlled-frame-visual` and `interactiveSmoke.status: not-run`. Successful visual collection uses status `completed`, not an interactive `passed`. Each JPEG is captured once, hashed, saved, and optionally logged through the same `PENNANT_QA_JPEG_*` chunk contract. Source file hashes and the release fingerprint bind the evidence to the exact implementation.

```bash
QA_LOG_PREVIEW=1 QA_LOG_REPORT=1 node scripts/browser-qa-visual.mjs
```

The script has a 210-second whole-suite watchdog, bounded startup/input/frame/capture operations, and bounded cleanup. It reports each actual callback's synchronous wall time, host round-trip time, the renderer's own call timings, optional app callback timing, CDP Task/Script/Layout/RecalcStyle CPU-counter deltas, long tasks, and GPU renderer metadata when available. These diagnostics exclude asynchronous GPU completion and do not measure autonomous FPS or physical-phone performance.

The next evidence comparison is specific: if quiet controlled frames and real menu input complete quickly while the same source's autonomous smoke stalls, that supports investigating scheduling/render contention. If quiet captures still stall, investigate the browser/driver/readback path. Neither result alone establishes a cause. The current DOM write caching, immediate camera cuts, and unchanged-frame render savings are source changes under test; no performance improvement is certified before measurements. No longer timeouts or local sandbox/browser-policy workarounds were introduced.

## Exact reviewed build

| Evidence | Identity |
| --- | --- |
| GitHub source commit | `88544b23180831643cff55d88d72d0f7ad75eceb` |
| CI run / job | `42577124953` / `129027241605` |
| Source fingerprint | `5503a3a92074b2e1fc75f4baeb4e410a4f57cd5371fade99b35f9afad3b78fa3` |
| Browser | Chrome `151.0.7922.34` |
| Final report | `test-results/ci-round5/report.json` |
| Proof manifest | `test-results/ci-round5/proofs.json` |

Independent verification matched **all 10 source-file SHA-256 hashes** in the CI report against the frozen local implementation. Recomputing the release fingerprint from sorted source paths and bytes matched the manifest. Both retrieved JPEGs matched the report and proof manifest in SHA-256 and byte length.

| Proof | Bytes | SHA-256 |
| --- | ---: | --- |
| `desktop-failure.jpg` | 133,783 | `413c30a4232fa9af096448929845a090237d69230aeac650e36f61cabb2958b0` |
| `mobile-landscape-failure.jpg` | 116,606 | `6346fc2209087a021c18c2484cbb46177201c2ba2845d59d7c68933ef68835e8` |

These are failure captures from the actual running game, not concept art. The mobile frame visibly contains the corrected horizontal Historical badge and textured field. Art acceptance remains an independent decision; these frames do not establish responsive controls or a finished match.

## Final browser result

The run completed in **69.7 seconds** with **11 recorded checks: 9 passed, 2 failed**. The nine passes consist of two saved failure captures, six limited error/resource checks, and the mobile renderer/canvas initialization check. **46 required checks did not run; both smoke flows remain incomplete.** Missing checks force failure.

| Viewport | Startup to QA hook | Exact flow failure | Failure capture |
| --- | ---: | --- | ---: |
| Desktop, 1440×900 | 6.639 s | Selected title screenshot exceeded its 15-second timeout after fonts loaded. | 14.384 s including statistics read |
| Mobile landscape, 844×390 | 6.434 s | `#play` click exceeded its 10-second timeout after the element was visible, enabled, stable, and the click action began. | 8.702 s including statistics read |

The mobile failure frame shows the gameplay interface, so the click may have been delivered despite the automation timeout. That observation does **not** verify reliable click completion or subsequent gameplay. No uncaught JavaScript exceptions, console errors, failed requests, or HTTP failures were recorded during these limited flows. Those clean logs do not convert missing interaction checks into passes.

Unexecuted checks include title-to-game completion; keyboard/touch aim; screen-right aim projection; camera focus release; pitch selection and actual pitch launch; Historical special suppression; Arcade special spending; pause/resume; sound controls; Houston selection; overflow; and the planned normal proof views. The complete per-viewport list is the report's `notRun` data.

| Captured renderer statistic | Desktop failure | Mobile failure |
| --- | ---: | ---: |
| Draw calls | 206 | 209 |
| Submitted triangles | 464,181 | 464,253 |
| Geometries / textures | 62 / 23 | 63 / 23 |
| Visible / allocated player models | 10 / 10 | 10 / 10 |
| Crowd instances | 4,456 | 4,456 |
| Pixel ratio | 1 | 1.25 |
| Shadow map | 1024 | 1024 |

These counters establish the captured scene's rendering workload; they are not an FPS, frame-time, or physical-phone performance measurement. The cause of the remaining action/capture timeouts is unresolved. Further diagnosis must distinguish renderer responsiveness, browser/driver behavior, and harness overhead rather than simply enlarging timeouts.

## Separate Node evidence

Runtime QA independently reran `npm test` against the frozen source: **19 tests passed, 0 failed**. Coverage includes deterministic three-inning replay, side changes, extras, walk-offs, bounded specials, timed batting, manual force-out throws, defender movement, input guards, and runner conservation. These are simulation/unit results. They do not prove that browser controls, visual animation, audio, or a human-played complete match work.

## Harness and reproducibility

`scripts/browser-qa.mjs` uses real keyboard, pointer/touch and DOM actions, with the app's explicit `?qa=1` state hook for assertions. It writes periodic JSON checkpoints and phase markers. The whole-suite watchdog fires at **210 seconds**, writes a failed report with missing checks, performs bounded cleanup, and exits nonzero. CI additionally sends TERM after 240 seconds with a 10-second kill grace.

Current bounds: launch 30 seconds plus a 31-second wrapper; actions, direct evaluations and input protocol calls 10 seconds; state reads 15 seconds; hook wait 30 seconds; each JPEG screenshot 15 seconds with a 16-second wrapper; context/browser cleanup 3 seconds; report writes 2 seconds. No context is requested again from the renderer-owned canvas: initialization reads its DOM dimensions and the existing scene's statistics.

Only four selected normal views and failure frames are captured. Each screenshot is captured **once as JPEG**; the saved artifact and optional log proof reuse the same bytes. `QA_LOG_PREVIEW=1` emits SHA-256-identified chunks of at most 46,000 base64 characters, and `QA_LOG_REPORT=1` emits the final JSON between explicit markers. Default logs remain compact apart from phase checkpoints.

```bash
npm run dev
# In a separate terminal on a permitted browser host:
QA_BROWSER_PATH=/path/to/official/chrome npm run qa:browser
```

Optional settings: `QA_BASE_URL`, `QA_OUTPUT_DIR`, and `PLAYWRIGHT_MODULE`. This execution host cannot launch Chrome because its socket syscall is denied; escalation was rejected by configured approval policy. The shared browser also rejected file-navigation by protocol policy. Neither restriction was bypassed. Actual browser evidence above came from private GitHub Actions.

`scripts/browser-qa-preview.mjs` can generate a self-contained local review HTML using official esbuild `0.28.2`. It does not publish a build. Its earlier preview is stale after subsequent source fixes and is not final QA evidence.

Three.js `0.187.0` is vendored with its core module, unmodified MIT license, and file-hash manifest. The npm package SHA-512 was verified before extraction; module import and geometry construction also passed. The official Chrome-for-Testing download succeeded locally, but local browser execution remained blocked as described above.

## Returned findings and remaining gate

The delegated loop found and returned two integration defects: the original batter stayed visible after becoming a runner, and zero animation delta was converted back into a live frame step. Both source fixes were independently re-read. Later captured UI review found the mobile vertical rules label extending below the scoreboard; the final image confirms the horizontal replacement. These corrections are concrete progress, not release acceptance.

Four earlier JPEGs in `test-results/ci-round3/` also passed independent hash/length verification, but belong to commit `52e919e295084d05b5a25387c8090fa238123c46`. That run was cancelled before a final report. Treat them as older partial visual evidence only.

The next bounded work item is to reproduce and diagnose browser action/capture responsiveness on the exact frozen build, then obtain a complete interaction smoke pass and a manually reviewed full match. Physical mobile Safari and the embedded itch.io build still require checks. Keep the release gate held until browser, gameplay and art reviews approve the same source fingerprint.
