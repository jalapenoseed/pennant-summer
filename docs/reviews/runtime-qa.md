# Runtime QA — 3D implementation pass

Updated 2026-11-09. **The first CI browser smoke run failed during startup. This is not a release approval.** The local execution host remains blocked as described below.

## First CI result and returned fix

The private review-branch CI run for remote commit `e1b45f0` launched Chrome **151.0.7922.34** successfully. Its report is retained at `test-results/ci-round2/report.json`. Both desktop and mobile timed out waiting for the explicit QA hook after 10 seconds. No uncaught JavaScript, console, or resource failures were recorded during that limited observation window; this does not establish successful interaction.

The desktop failure capture subsequently recorded a running Three.js scene: **808 draw calls, 1,741,556 triangles, 207 geometries, 13 textures, 10 players, and 5,747 crowd members** at 1440×900. A 1,229,228-byte PNG artifact was written. No mobile screenshot was obtained in that run. This establishes that the scene initialized by failure capture time; the startup timeout is consistent with heavy rendering, but does not by itself prove its cause.

The next QA revision uses a bounded 30-second hook wait with 100ms polling, records navigation/hook/startup durations, gives each screenshot an explicit 60-second maximum, and records capture duration/failure. Failure captures are now included in opt-in JPEG proof logging. JavaScript and console error gates remain unchanged. Rendering performance corrections are being handled by the renderer owner before rerunning.

## Dependency readiness

Three.js **0.187.0** is vendored in `src/vendor/three.module.js`, with its relative dependency `three.core.js`, the unmodified MIT license, and a SHA-256 file manifest in `three-provenance.json`. The upstream npm package was downloaded from `https://registry.npmjs.org/three/-/three-0.187.0.tgz`; its SHA-512 integrity matched the official npm package metadata before extraction. No runtime CDN dependency is required.

Node module import succeeded, `THREE.REVISION` returned `187`, a `BoxGeometry` constructed successfully, and all three vendored file hashes matched the manifest. These checks establish module availability, not browser rendering correctness.

## Browser blocker and evidence

The installed Playwright bundle requests Chromium revision 1234 / Chrome 151.0.7922.34. Its download endpoint returned a 195-byte HTML “Site Unavailable” response instead of a ZIP, causing the previous ZIP extraction errors.

Official Chrome-for-Testing metadata at `https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions-with-downloads.json` identified stable **157.0.8103.38**. The corresponding official archive at `https://storage.googleapis.com/chrome-for-testing-public/157.0.8103.38/linux64/chrome-linux64.zip` downloaded successfully (203,502,190 bytes), extracted, and reported its version. This local tool installation lives outside the repository.

Launching that browser through Playwright fails before any page can be opened:

```text
FATAL:chrome/browser/process_singleton_posix.cc:297
Check failed: . socket() failed: Operation not permitted (1)
```

An escalated launch was rejected by the environment's configured approval policy (`sandbox_approval: false`). No sandbox settings were changed and no further bypass was attempted. The dependency download problem is resolved; the remaining blocker is local process permission.

`test-results/browser-qa/report.json` records the observed browser-launch failure. **No desktop/mobile gameplay screenshot, WebGL success, console-clean result, or real-browser interaction pass has yet been obtained on this host.**

## Reproducible browser gate

`scripts/browser-qa.mjs` runs against an already-running app server and writes a JSON evidence report plus PNG screenshots. It can use a project-installed `playwright`, the managed runtime's Playwright, or an explicit `PLAYWRIGHT_MODULE` path. Point `QA_BROWSER_PATH` to an official installed Chrome executable when Playwright's bundled browser is unavailable.

```bash
npm run dev
# In a second terminal on a host that permits browser processes:
QA_BROWSER_PATH=/path/to/chrome node scripts/browser-qa.mjs
```

Optional variables: `QA_BASE_URL` (default `http://127.0.0.1:5173/`), `QA_OUTPUT_DIR` (default `test-results/browser-qa`), `PLAYWRIGHT_MODULE` (absolute path to Playwright's module). The gate requests `?qa=1` to read the game's explicit test state, while driving user controls through keyboard, pointer/touch, and DOM button interactions.

Planned evidence includes desktop 1440×900 and touch landscape 844×390, title/gameplay/field/overview captures, WebGL2 draw statistics, both selectable teams, rules selection, aim input, actual pitch-phase and pitch-count changes, arcade energy consumption, pause/resume, sound toggle, overflow, uncaught JavaScript errors, and failed resource requests. Source hashes accompany the report. Viewport emulation is not a physical iPhone performance test. The smoke gate alone does not establish a complete three-inning game or final art quality.

## Self-contained review preview

`scripts/browser-qa-preview.mjs` bundles the current game JavaScript into an IIFE and inlines its CSS in `test-results/browser-qa/preview.html`. This local review file needs neither a local HTTP server nor runtime CDN requests. It contains no data-URL wrapper. The corresponding `preview-manifest.json` records source hashes, output hash, and tool version.

Official npm **esbuild 0.28.2** installed successfully into an external QA-tool directory, and its native bundler executed successfully on this host. The first integrated preview is 1,414,590 bytes. This establishes bundling readiness only; a browser still needs to open and test the file. Rebuild after source changes:

```bash
ESBUILD_MODULE=/path/to/esbuild/lib/main.js node scripts/browser-qa-preview.mjs
```

Use a supported browser file-navigation path to `preview.html?qa=1`, or set `QA_BASE_URL` to that file URL on a permitted Playwright host. Creating this file does not deploy or publish a build.

The shared browser's file-navigation attempt was also blocked by its protocol policy. It is not treated as a pass and no workaround of that policy is attempted. The lead is preparing a private GitHub Actions run on an ordinary permitted Playwright host instead.

For that authored-game CI review, `QA_LOG_PREVIEW=1` optionally writes four normal JPEG evidence images plus failure captures when needed into clearly marked, SHA-256-identified base64 log chunks of at most 46,000 characters each. The normal PNG and JPEG files remain artifacts. The selected normal proofs are desktop title, desktop batting, desktop fielding, and mobile landscape gameplay. `QA_LOG_REPORT=1` emits the JSON report between explicit begin/end markers. Default output remains compact. Implementing these paths does not itself constitute screenshot review.

## Pending independent review

- Run the gate against the integrated renderer/gameplay on a permitted browser host.
- Inspect actual screenshots against the art-direction criteria.
- Play a complete match and verify side changes, final score, manual fielding, throws, and runner decisions.
- Exercise physical mobile Safari and embedded itch.io behavior before claiming device readiness.

## Integration inspection findings

These are source-level findings, not substitutes for visual review. They were returned to the rendering owner and both source corrections were independently re-read. Browser regression evidence remains pending.

| Finding | Evidence | Correction status |
| --- | --- | --- |
| Original batter remains visible after becoming a runner | Simulation marks the batter `hidden=true` during live play; renderer originally unconditionally restored group visibility. | Fixed in source: group visibility now respects `!p.hidden`. |
| Pause advances animation time | Parent passes `dt=0` while paused; renderer originally changed zero back to a frame step with `dt || 1/60`. | Fixed in source: finite zero deltas remain zero. |
