# Pennant Summer — independent art direction gate

Review owner: Art direction agent. Scope: visual quality, readability and correspondence to the selected concept. Reference inspected: `art/references/concept-board.png` and GDD sections 7 and 11. This document does not certify gameplay, historical sourcing, performance or licensing.

## Current disposition

**Round 5 handoff: visual milestone NOT APPROVED.** The latest actual captures confirm improved field surfaces and a repaired horizontal ruleset badge. The browser smoke flow timed out and returned only a desktop title view and a mobile image that may be mid-camera transition. These are insufficient to retest the principal-character silhouette, settled hero composition, corrected live-fielding camera or contact animation. Round 3's critical failures remain open until the corresponding updated runtime views are reviewed.

The concept board remains the target, not a screenshot of achieved geometry. A successful renderer, passing simulation tests or a functioning camera cannot by itself pass this gate. This build is an engineering prototype with an emerging art direction; it does not yet resolve the user's rejection of crude graphics. Live fielding, contact animation and the Arcade/Historical visual comparison remain unverified. The final handoff below separates visible improvements from source changes that lack adequate visual evidence.

## What makes the target work

The hero panel combines a low baseball camera, adult athletic players, a clear white ball, warm wood and leather, green steel decks with visible depth, a brick urban skyline and a bright blue sky. Its vintage identity comes from the architecture, clothing, equipment and typography. It does not depend on a sepia overlay, a low-resolution filter or artificially blurred gameplay.

Use the cream, red, green, navy and sky-blue palette from the GDD as a starting point. Turf needs a lighter value than steelwork; dirt needs a warmer value than uniforms; the ball must contrast against both turf and stands. Strong silhouettes and deliberate color grouping matter more than reproducing every painterly detail in the illustration.

The board's jersey numbers, field distances, scoreboard totals and incidental text are unapproved generated details. Do not copy them as historical data. The park is a historically inspired interpretation until sourced geometry is locked. Its main scoreboard should follow the GDD's electric-board direction; menu scorecards may borrow manual-board typography.

## Acceptance criteria

Every critical row must pass on actual gameplay views. A “partial” result remains open and cannot be counted as a pass.

| Area | Pass condition | Fails the gate |
|---|---|---|
| Spatial scene | Field, actors, park and cameras share a coherent 3D world. Perspective, depth, occlusion and directional lighting agree as the camera changes. Contact shadows or an equivalent grounding treatment prevent floating feet and props. | A flat canvas scene, billboard characters used as the only principal actors, or a flat field surrounded by decorative rectangles presented as finished 3D art. |
| Principal players | At batting/pitching distance, the player reads as an adult baseball athlete: torso, shoulder line, pelvis, elbows, knees, hands and cleated feet; readable cap brim; uniform sleeves, belt and socks; appropriately held glove or bat. Moderately enlarged head/hands are acceptable when the body still reads as adult. | Unmodified capsules, cylinders or boxes as final principal bodies; toddler proportions; floating glove/bat; identical stiff poses for every action. Procedural construction is allowed, but primitive origin must not dominate the silhouette. |
| Expression and pose | Ready stance, pitching windup/release, swing/follow-through and fielding stance use distinct balanced body poses. At close range, brows, nose/jaw and cap create a deliberate face rather than an empty sphere. | Static mannequin moving along a path; no weight transfer; bat not connected to the hands; windup unrelated to release. |
| Equipment | Wood bat has a taper, barrel and handle; glove has a readable pocket/fingers silhouette; baseball is light and distinct; catcher equipment reads as protective gear. Leather, wood, cloth and painted metal differ in color/roughness or authored surface detail. | Same shiny plastic material on every asset, bat rendered as an untapered stick at hero distance, glove rendered as an anonymous sphere, modern product marks or unreviewed sponsor textures. |
| Field | Home plate, foul lines, mound, infield dirt, bases and playable outfield form one legible diamond. Bases belong to the field geometry and remain readable when the camera changes. Surface variation is restrained and coherent with scale. | Disconnected bases, arbitrary white lines, perfect toy-sized square turf, geometry clipping through the mound, grass pattern so noisy that ball tracking is difficult. |
| Urban park | At least three legible depth layers: playing enclosure; occupied seating/green structural decks; brick city massing or upper structures beyond. Architecture has supports, fascia and vertical breaks rather than an undifferentiated wall. Electric-board treatment and clock reinforce the selected direction. | Empty arena, repeating bare cubes as final architecture, crowd colors pasted onto a flat wall without seating depth, roof or supports intersecting gameplay cameras. |
| Color and light | Saturated but controlled afternoon light, warm dirt/leather, cool green structure, cream uniforms, sky-blue background. Key forms keep readable light and shadow sides. Color grouping survives mobile reduction. | Flat unlit colors across the whole scene; muddy sepia treatment; aggressive bloom/CRT effects; black shadow swallowing players; excessive exposure erasing ball/uniforms. |
| Batting camera | Low plate view gives an unobscured release point and visible strike region. Batter/catcher frame the action without blocking the pitch path. Aim marker and ball remain separable. | Pitcher microscopic against a wall; batter obscures release; plate/strike region clipped by HUD; wide angle distortion dominating the hero view. |
| Pitching camera | User can see target, pitcher action and intended travel. Direction remains consistent with controls. A shared plate view is acceptable if it serves both actions clearly. | Camera jumps to an unrelated axis without orientation feedback, unclear active side, or target hidden behind the player. |
| Fielding camera | Contact transitions to an elevated view that contains the ball, active fielder and relevant base/runner decision. A ball-ground marker aids depth; selected actor has shape/icon feedback, not color alone. | Ball exits frame during a live decision; arbitrary full-field zoom makes actors unreadable; cuts reverse movement input; player cannot tell ball height from ground location. |
| HUD | Score, inning/half, outs, count, occupied bases, ruleset and active actor are readable without zoom. Vintage lettering is used sparingly around clear numerals and labels. Control prompts match current action. | Ornamental overlay overwhelms play; unlabelled lights; inaccurate base occupancy; illegible red-on-green text; debugging text presented as final broadcast graphics. |
| Mobile landscape | At a representative 844×390 CSS viewport, essential play and HUD are in frame; touch targets are at least 48 CSS pixels, safe-area aware and outside the main pitch corridor. No horizontal page scrolling or clipped action controls. | Desktop scene simply cropped into a narrow viewport; buttons overlap release/strike region; text too small to read; selected fielder hidden by controls. |
| Arcade effect | A short, intentional effect clarifies the ability, preserves a visible ball core and ends cleanly. Historical mode has no special trail. Reduced-motion option removes camera shake/dramatic cuts. | Full-screen glow hides pitch timing, unexplained persistent effects, superpower graphics appear in Historical mode, motion required for legibility. |

## Evidence required for each review round

Record the build/commit and capture size. Captures must come from the actual running game, not from a concept render, editing overlay or separately assembled mockup.

1. Desktop batting view during a pitch, with HUD and principal player visible.
2. Desktop pitching windup/release and a close-enough player view to judge anatomy, kit and prop attachment.
3. Live ball-in-play fielding view, including the selected defender, ball-ground marker and a meaningful runner/base decision.
4. Mobile landscape batting and fielding views at 844×390 CSS pixels, with touch controls visible.
5. A short motion capture or frame sequence spanning release, contact and camera transition. Still images cannot prove animation, ball tracking or control orientation.
6. Historical/Arcade comparison of the same action to verify that the effect is optional and readable.

A park overview is useful supporting evidence, but cannot substitute for the gameplay camera captures. Performance and baseball rules need their own reviewers; an attractive screenshot cannot certify a playable inning.

## Build–review–fix contract

The rendering owner implements the scene; this reviewer assesses captures independently. Report defects as observable issues with a specific view, severity and corrective direction. Fixes return to the implementation owner, followed by a new capture of the same case. A feature author must not mark their own visual milestone approved.

- **Critical:** breaks the selected identity or blocks live play readability; includes principal mannequin characters, absent park depth, hidden ball or unusable mobile controls. Blocks art acceptance.
- **Major:** conspicuous quality defect in a principal view; includes disconnected equipment, incoherent material scale, clipping, poor camera composition or unreadable HUD. Blocks art acceptance until fixed or explicitly scoped into an honestly labeled engineering build.
- **Minor:** polish that does not change identity or decisions; includes small crowd repetition, distant facade variation or subtle surface seams. Can remain in a prototype with a recorded follow-up.

Review each round in this order: whole-scene first impression; hero player silhouette; ball and field readability; park/material coherence; HUD/mobile; motion. This prevents spending a round polishing signage while the principal actors remain unacceptable.

## Immediate production priorities

1. Establish one convincing batting/pitching hero view using the final camera scale. If the principal character is visibly a mannequin, improve its silhouette and pose before adding further scene decoration.
2. Build the urban park in visible depth layers, then tune lighting and a deliberately limited material palette. Use small repeated crowd geometry with color families; avoid single-color empty stands.
3. Add posed action states and coherent prop attachment. The ball must visibly leave the hand and bat contact must occur near the actual bat.
4. Make elevated fielding and mobile controls readable, then tune the broadcast HUD and optional effects.

Do not substitute generated concept imagery for runtime assets or report art generation, rigging or historical accuracy that has not happened. Original procedural geometry can be an effective prototype route, provided it meets the same visible standard.

## Review log

| Round | Evidence inspected | Result | Required next action |
|---|---|---|---|
| Direction baseline | GDD v0.1 sections 7/11 and selected concept board | Target accepted; actual 3D render unreviewed | Renderer owner supplies actual desktop/mobile gameplay captures and a motion sequence. |
| CI round 3 | Actual JPEGs from app commit `52e919e`; parent reports current `bfa6870` has the same game source. Desktop title, Houston batting, diamond camera, and mobile Historical play inspected. | **FAIL — visual milestone.** Real 3D assembly established; character silhouette, field materials and elevated camera need another production round. | Address the critical/major findings below, then capture the same views plus a real live-fielding play and contact sequence. |
| CI round 5 / final session handoff | `88544b23180831643cff55d88d72d0f7ad75eceb`; actual desktop/mobile failure captures plus `proofs.json` and `report.json`. | **NOT APPROVED — incomplete retest.** Field texture/apron improvements and ruleset containment confirmed. Smoke flow failed timing limits; required character/camera/motion evidence absent. | Resume from the exact remaining evidence list below. No additional implementation round requested in this session. |

## CI round 3 — observed findings

Evidence directory: `test-results/ci-round3/`. Desktop captures are 1440×900 pixels. The mobile image is 1688×780 pixels, representing the requested 844×390 CSS viewport at 2× density. These are runtime captures, not concept illustrations. Parent verified their hashes against the CI log; this review assesses the visible content, not the transport procedure.

| Priority / result | Evidence and visible defect | Correction and retest |
|---|---|---|
| Critical — fail: principal players | In `desktop-houston-batting.jpg` and `mobile-landscape-historical-play.jpg`, the foreground catcher and batter have spherical shoulder joints, rigid tubular torsos, conspicuous waist/pelvis breaks and segmented legs. The catcher reads as a jointed toy, not the adult athletic character in the target board. Uniform stripes make the disconnected surfaces more noticeable. | Build a continuous athletic outer silhouette: shoulders flow into sleeves, cloth covers joint intersections, torso tapers into a coherent pelvis, knees/elbows bend without exposed mechanical seams. Use a convincing catcher crouch and a balanced batter stance. Keep stylization, but remove the mannequin appearance. Retest at gameplay distance and a closer three-quarter view. |
| Critical — fail: elevated camera | In `desktop-fielding.jpg`, the foreground stadium roof occupies roughly the lower quarter of the image and obscures the area immediately behind/around home plate. This view also makes active actors tiny relative to the surrounding architecture. | Move the live camera inside the playing envelope, or deliberately hide foreground occluding roof sections for this camera. Frame the relevant field action more tightly. Retest on an actual hit while ball, selected defender and meaningful base/runner decision are simultaneously visible. |
| Major — fail: material hierarchy | Turf and dirt in all four frames are large, nearly uniform color areas. The catcher/batter surfaces appear smooth and plastic. The board has readable cloth, leather, wood and turf grouping; the current render has little comparable material distinction. | Add restrained broad mowing/value bands and low-amplitude turf variation; warmer irregular dirt variation and softened authored edges; differentiated cloth/leather/wood roughness/color. Do not add high-frequency noise or an overall retro filter. Retest full scene and mobile to preserve ball contrast. |
| Major — partial: hero composition | The batting frame has a clear central mound and visible release area, but the pitcher is small and the park behind him reads mainly as brick boxes and thin bleacher rails. The target's close, layered green-steel grandstand atmosphere is weak from this camera. | Tune focal length/position to give plate-to-mound action more screen area; include readable nearby deck fascia, structural supports and seating depth at a side of the hero composition. Maintain an unobscured release corridor. Use the gameplay camera to judge the park, not only the aerial title view. |
| Major — partial: HUD | The cream/gold-on-green score treatment, B/S labels and substantial touch buttons are readable. However, the vertical `HISTORICAL` label extends below the scoreboard onto the sky in both play captures; on mobile the final letters lose contrast and the label is visibly outside its container. | Put the ruleset in a horizontal chip or shorten its treatment within the scoreboard height. Test both ruleset names at the same mobile size and with safe-area emulation. This captured build has addressed the earlier missing B/S labels. |
| Major — unverified: motion/contact | The mobile capture shows a ball near the pitcher, but there is no release/contact frame sequence. The renderer reports a corrected analytical bat/ball alignment; a numeric pose check cannot establish how contact reads in the running game. | Capture several successive actual frames around release and swing contact. Confirm ball leaves the hand, bat crosses the visible ball path, the body follows through and props remain attached. |
| Major — unverified: live fielding | `desktop-fielding.jpg` shows `Strike 1`, an `ON THE MOUND` player strip and a manually selected `The diamond` camera. It is not evidence of a live batted ball, selected defender, running decision or contact-triggered camera transition. | Capture a real live play. Do not count this static camera frame as proof of fielding-camera readability. |
| Partial: park identity | Clock/electric-board treatment, original advertising, red brick massing, green structure and seated crowd are visibly implemented. The title view shows real stadium depth. The compact urban atmosphere remains schematic, with an empty pale outer ground plane and repetitive facade/rail detail. | Keep these implemented assets. After fixing the hero view and foreground obstruction, vary facade massing and deck depth where the gameplay camera actually sees them; avoid spending the next round on distant decorative detail. |
| Unverified: optional effects and accessibility | None of these four images demonstrates an Arcade effect, reduced-motion behavior, safe-area emulation or a phone fielding view. | Supply the missing cases before marking their rubric rows passed. |

### Next round order

1. Remove the roof obstruction and capture a genuine live-fielding event. This is a live-play readability blocker.
2. Replace the foreground mannequin silhouette with a continuous cloth-covered adult body and convincing action poses. This is the most obvious identity failure at first glance.
3. Add field/material variation and tighten the hero camera while preserving ball visibility.
4. Repair the overflowing ruleset label, then provide desktop/mobile retests and a contact motion sequence.

The title typography, basic broadcast palette, actual 3D depth, original park signage and clock are worth retaining. Their presence is progress, not a substitute for the blocked visual criteria above. The next review must judge the new rendered output, not a count of meshes, triangles or authored features.

## CI round 5 — final session handoff

Source commit: `88544b23180831643cff55d88d72d0f7ad75eceb`.

Source fingerprint: `5503a3a92074b2e1fc75f4baeb4e410a4f57cd5371fade99b35f9afad3b78fa3`.

Inspected evidence: `test-results/ci-round5/desktop-failure.jpg`, `mobile-landscape-failure.jpg`, `proofs.json` and `report.json`. Desktop image is a title/overview view. The mobile image was taken after the Play click timed out; its camera may be transitioning. It must not be treated as settled batting/pitching composition. In particular, the cropped foreground batter in this image is **not sufficient evidence of a settled-camera defect**.

| Item | Latest visible result | Handoff status |
|---|---|---|
| Field surfaces | Grass now has broad checker/mowing value variation and surface texture; clay has visible texture and a rounded apron. This directly improves the earlier flat-color field. | **Partial improvement verified.** Keep the UV/material fix. At settled gameplay distance, check whether the checker contrast competes with the ball; the target uses calmer variation. No ball-tracking sequence was returned. |
| Ruleset badge | `HISTORICAL` is horizontal, contained inside the mobile scoreboard and clearly readable. | **Specific captured defect fixed.** This passes the previously overflowing Historical-label case at this viewport. Arcade text and safe-area cases still need evidence. |
| Lighting and park | Depth, original signage, green decks, brick skyline and crowd remain present; the new field treatment makes the park more coherent. | **Partial.** The title overview is useful, but it cannot certify hero-camera park composition or live-play visibility. |
| Principal-player construction | Renderer reports continuous jersey/sleeve treatment, covered joints and revised poses. Latest captures show actors too distant or partially cropped to assess that change against the selected concept. | **Retest required.** Do not claim either that the old shoulder defect necessarily persists unchanged or that it is solved. Board-level adult character quality remains unapproved. |
| Fielding roof obstruction | Renderer reports a camera position inside the roof envelope. No updated live-fielding frame was returned. The roof visible in the title overview is not itself a defect. | **Retest required.** Round 3's obstructed gameplay-camera case remains open. |
| Contact / release / motion | No usable motion sequence, contact frame series or automatic camera transition evidence was returned. | **Unverified.** Source math and pose probes remain supporting checks only. |
| Mobile play controls | Visible buttons and score state are legible in the failure capture; the smoke flow did not complete. | **Partial visual evidence only.** Do not certify play, settled layout, safe areas or successful touch actions from this frame. |
| Runtime validation | `report.json` records desktop screenshot timeout and mobile Play-click timeout. It also records no page exceptions, console errors or failed application requests in those contexts. Captured renderer statistics are 206–209 draw calls and roughly 464,000 triangles. | **Failed validation run.** The counts describe the captured scene, not achieved frame rate or mobile performance. Most interaction checks are listed `notRun`; no functional pass can be inferred. |

### Exact remaining review evidence

1. A stable latest-build desktop plate view and stable 844×390 CSS mobile plate view, captured after an explicit camera-settled condition. Include a close three-quarter player view to assess cloth continuity, adult proportions, equipment and facial treatment.
2. A genuine batted-ball event using the automatic fielding camera, with the ball/ground marker, selected defender and relevant base/runner decision visible. This must retest the foreground-roof failure.
3. Release/contact/follow-through frames or short motion capture from the actual running game, including the automatic plate-to-field transition.
4. Historical versus Arcade action comparison, reduced-motion behavior and a mobile safe-area layout case.
5. A browser smoke run that completes its expected checks. Performance review must separately establish measured frame timing on the intended environment; triangle/draw-call totals do not establish it.

The next owner should start with reliable capture/interaction timing so the visual review can inspect the corrected implementation. Then resolve the remaining principal-character and live-camera gaps against the board. No art milestone, playable milestone or publication readiness is approved by this handoff.

