# Pennant Summer art production

State: source specifications prepared; no paid jobs submitted, no external models admitted. The current development branch uses an actual Three.js renderer with procedural 3D players and a ballpark. These are engineering assets awaiting visual approval; the target remains the detailed, colorful **3D** concept board. SNES inspiration describes pace and readability, not a low-quality graphics ceiling.

## Pipeline

1. Start on the user's production desktop. Run `npm run art:doctor` to discover `game-dev`, capabilities and local readiness. The script records a report in ignored `art/runs/`. It never reads credentials.
2. Read the current local command/schema authority. Match `production-plan.json` and the specs to its supported request schema; these specs are intentionally **not** fabricated provider request payloads.
3. Reuse existing suitable assets first. For a new organic model, select an approved reference; Tripo is optional for generation, then Blender for inspection, repairs, rigging and export. Stadium/equipment favor reusable local modeling. Preserve unmodified source bytes and exact prompts.
4. Provider generation requires configured credentials and an explicitly approved job/spend ceiling. No provider submission is authorized by these stored specs.
5. Inspect GLB, validate against the project budget, normalize only if needed, inspect and validate again. Build a canonical package with provenance, license, source hashes and receipts. Verify it.
6. Run a `game-dev vendor admit` dry-run for this project and `public/assets/<asset-id>`. After authorized admission, retain the lock receipt and add its file hashes to `assets.lock.json`. Never mark a planned job as admitted.
7. `npm run assets:check` enforces hashes and presence of provenance/admission records during every build. It is an additional project check; it does not replace canonical package verification or GPU review.
8. Import only admitted external assets into the existing 3D renderer, test mobile LODs, animate, capture gameplay and review art inside the game.

## Layout

- `specs/`: dimensions, budgets and exact creative prompts.
- `references/`: concept boards and source index; visual development, not archival evidence.
- `provider-downloads/`, `staging/`, `runs/`: ignored work areas.
- `receipts/`: small approved package/admission receipts that travel with committed assets.
- `../public/assets/`: admitted runtime assets only. Empty until actual production succeeds.

Never store API keys, raw credential output, downloaded executables or private provider account data in this repository. Do not silently bypass unknown licenses or validation failures. Use original sponsors and placeholder uniforms until final historical/rights review.
