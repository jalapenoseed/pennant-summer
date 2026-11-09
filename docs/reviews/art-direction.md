# Pennant Summer — independent art direction gate

Review owner: Art direction agent. Scope: visual quality, readability and correspondence to the selected concept. Reference inspected: `art/references/concept-board.png` and GDD sections 7 and 11. This document does not certify gameplay, historical sourcing, performance or licensing.

## Current disposition

**Round 9: visual milestone HELD; contact continuity is visibly improved.** Ten actual sampled runtime frames now show the low/off-center pitch meeting the bat at its preserved endpoint, the same hitter remaining through follow-through, and that actor transitioning into a runner. The earlier center-plate reset and instant upright-runner replacement are fixed for this captured case. The oversized AI-catcher marker is also gone. A remaining action-readability defect is now clear: the catcher rises into the foreground and hides much of the hitter's hands/torso during the 80–180 ms follow-through. Principal characters and hero-visible park/material treatment remain below the selected art standard.

The concept board remains the target, not achieved runtime art. Round 9 advances the actual CPU simulation/scene every diagnostic step and submits the GPU at selected checkpoints. Its images are valid evidence of those sampled states, not proof of smooth continuous motion, ordinary interactive performance or physical-device readiness. Art acceptance depends on visible quality, not on whether a particular asset provider or pipeline was used. Earlier findings below are retained as review history; the round 9 section supplies the current detailed disposition.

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
| CI round 6 / controlled-frame review | `1dc089a92e9e040ed64f6371f6ebc6fa00896b3c`; seven actual controlled-RAF runtime captures and diagnostic state records. | **NOT APPROVED — partial visual progress.** Roof obstruction and overflowing rules label fixed; stable plate composition and live-ball framing now evidenced. Character quality and contact continuity remain below target. | Deliver a continuous hero plate-action sequence plus a close character review; retain the corrected camera/material work. Controlled frames do not prove normal performance. |
| CI round 9 / contact sequence | `de8398f7355ea3eef3dc232627ebca75ea507926`; ten sampled runtime JPEGs and contact/actor diagnostic state records; CI `42588327866`. | **HELD — sampled contact fixes verified, final art not accepted.** Preserved impact endpoint, same visible actor through follow-through/run, and oversized marker removal evidenced. Catcher occlusion and character quality remain. | Retest a bounded catcher-pose/framing correction, then complete a hero character/kit quality pass. Obtain continuous-motion and ordinary-play evidence separately. |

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

## CI round 6 — stable renderer review

Source commit: `1dc089a92e9e040ed64f6371f6ebc6fa00896b3c`.

Source fingerprint: `d2949ede07d1e7d12b4b4d866e471d69d6415d1327325ad52774baccc76f4d4c`.

Inspected all seven actual images in `test-results/ci-round6/`: `controlled-desktop-title.jpg`, `controlled-desktop-plate.jpg`, `controlled-desktop-fielding-static.jpg`, `controlled-desktop-pre-contact.jpg`, `controlled-desktop-contact-after.jpg`, `controlled-desktop-live-ball.jpg`, and `controlled-mobile-plate.jpg`. Diagnostic state records were inspected for the pre-contact, contact-after and live-ball images. The parent verified image bytes and SHA proofs against the source-linked capture output. These images use controlled RAF advancement; they are not illustrations or substituted mockups.

### Specific gate findings

| Gate | Finding from actual frames | Disposition |
|---|---|---|
| Foreground roof obstruction | `controlled-desktop-fielding-static.jpg` shows the full infield, including home, with no foreground roof across the action. `controlled-desktop-live-ball.jpg` preserves that unobstructed field during a real live-ball state. | **Prior critical defect fixed for these views.** Do not generalize to every fly-ball/runner camera case yet. |
| Plate framing | Desktop and mobile plate images now place batter/catcher toward the foreground side, leaving a clear mound-to-plate corridor. The mound/pitcher has greater presence than round 3. Cropping the foreground catcher is acceptable composition; it is not the earlier transitional-camera failure. | **Specific composition improvement verified.** Current scene is a usable plate-view foundation. Release/action motion still requires a sequence. |
| Rules badge / HUD | Horizontal Historical badge remains inside the score panel on both sizes; score/count, active role and main action are readable. Mobile buttons sit outside the central pitching corridor. | **Captured Historical-label defect fixed.** This is layout evidence only; Arcade label, safe areas and touch behavior require their own cases. |
| Turf / clay / light | Textured clay, rounded apron and broad turf variation are clear. Directional shadows give the field depth. The repeating checker pattern is stronger and more regular than the concept's calmer surface grouping. | **Partial art pass.** Keep the improved materials; reduce repetitive checker contrast or use broader mowing bands after the principal character/action blocker. Retest ball visibility on both lit and shadowed turf. |
| Character silhouette and clothing | Foreground figures have less exaggerated shoulder spheres and a more coherent torso/pants shape than round 3. However, the batter's sleeve appears as a rigid capped tube, uniform sections remain visibly segmented, and the contact-after runner is an upright assembly with a conspicuous belt/seat transition. The target's muscular weight, fabric shaping and expressive pose are still absent. | **Major quality gap remains.** These are improved procedural prototype characters, not the approved final art standard. No historical likeness or authoritative uniform claim is made. |
| Face / equipment | Caps, glove, tapered bat, catcher mask and uniform colors are recognizable. The supplied viewpoints mostly show the backs of heads or distant faces. | **Partial / unreviewed close detail.** A close three-quarter adult face, glove pocket, hands on the bat and uniform silhouette are still required; source geometry descriptions cannot substitute. |
| Contact continuity | Pre-contact image shows a swing and a visible approaching ball. In `controlled-desktop-contact-after.jpg`, the visible batter is gone and an upright runner without the bat has appeared at home. Diagnostic records confirm `phase=live`, `phaseTime=0`, `batter.hidden=true`, and a new runner at progress 0. No visible follow-through exists in this sampled handoff. | **Major action-presentation defect.** Preserve the hitter through contact/follow-through and transition deliberately into running. Do not instantly substitute an idle runner pose. |
| Ball/contact location | Pre-contact state has ball approximately `(-0.580, 0.635, 0.522)` near the end of a low, off-center pitch; the next sampled live state starts it at `(0, 0.9, 0.3)`. The supplied images do not show an exact barrel/ball collision. | **Contact alignment not passed.** Review the actual collision sample and carry its world position into outgoing ball flight; avoid a center-plate reset that disconnects the visible hit from the pitch. The two sampled frames alone do not quantify the instantaneous collision error. |
| Live-ball framing | The live-ball image contains the white ball, home, first-base route and a runner leaving the plate. Diagnostic state confirms a real batted ball at `live` time about 0.32 seconds. | **A real live play is now evidenced.** Still unverified: user-controlled defense, selected-defender clarity under input, ground marker across different ball heights, fly-ball framing and a phone fielding case. |
| Selection feedback | Contact-after plate view shows a very large yellow selected-catcher triangle in the foreground. It is more visually dominant than the gameplay ball or normal player indicator. | **Major polish/readability issue.** Clamp marker screen size and show context-appropriate indicators; the batting player's contact view should not be dominated by an AI defender marker. |
| Motion / performance | Controlled state advancement produced the seven frames, including a contact-to-live transition. It supplies no continuous video or ordinary RAF performance proof. | **Not certified.** Do not turn CPU submission timings, successful controlled capture or isolated poses into a smooth-animation/FPS claim. |

### Next highest-value art task

Produce one convincing **hero plate-action sequence** using the actual gameplay player: loaded stance, windup/release, barrel contact, follow-through, then a deliberate transition into running. This is more valuable than additional crowd, facade or signage detail. It joins the largest remaining visual gap—rigid principal characters—to a now-observed gameplay presentation discontinuity.

The bounded acceptance package for that task is:

1. A close three-quarter still and a side still of the same runtime character. Show a continuous adult shoulder/torso/pelvis/thigh silhouette, sleeves that do not resemble capped tubes, grounded cleats and deliberate face/hand/glove shapes. Preserve the silhouette when bent or twisted; more tiny facial parts or extra polygons alone will not satisfy this.
2. Actual frames around the exact hit plus a short continuous motion capture. Ball position must remain continuous through contact; both hands must stay attached to the handle through the swing; the hitter must follow through before the bat is removed and the run begins. Grounded feet and weight transfer should be visible, not only arm rotation.
3. The same beat in the stable desktop and mobile plate cameras, followed by an automatic live-field view with readable ball and actor feedback. Keep the fixed roof geometry/camera and contained HUD intact.

Secondary work after that beat: calm the checker pattern, enrich the hero-visible green deck/brick material hierarchy, and review a fielding/throw/catch action. Required later evidence still includes Arcade versus Historical effects, reduced-motion behavior, mobile fielding/safe areas, sustained ordinary play and final sourced character/park reference validation. None of those is approved by the current frames.

## CI round 9 — contact and actor continuity review

Source commit: `de8398f7355ea3eef3dc232627ebca75ea507926`.

Source fingerprint: `00a5e1b1ccc8f94ea910d0f159badd415d941269ef9373b933fa1e5233b03bda`.

CI run: `42588327866`. Evidence directory: `test-results/ci-round9/controlled-frame-visual-evidence/browser-visual-contact/`.

All ten JPEGs were inspected independently, along with `diagnostic-report.json`: desktop plate, release, preimpact, impact, follow-through at 80 and 180 ms, first stride and live field; mobile impact and 180 ms follow-through. The diagnostic reports completion. Actual simulation and scene state advance at every CPU step, with one GPU submission at each sampled capture. This is neither a normal-performance test nor a continuous-motion recording.

### What the samples establish

| Sample | Observed / recorded state | Review conclusion |
|---|---|---|
| Desktop plate / release | Stable familiar framing; release sample has an action pose rather than only the idle mound stance. Ball corridor stays clear. | A genuine release state is evidenced. One release pose does not certify the full pitching animation or exact hand-to-ball departure. |
| Desktop preimpact | Low/off-center incoming ball remains near the extending bat; hitter leans/reaches into the low contact. | The pose now responds to contact location instead of using a generic center-plate swing. |
| Desktop and mobile impact | Ball visibly meets the bat. Incoming endpoint, contact record and outgoing origin agree at approximately `(-0.585, 0.5742, 0)`. Hitter stays visible with bat equipped. | **Prior center-reset/instant-replacement defects fixed for this captured case.** This is a sampled alignment pass, not coverage of all pitch/contact locations. |
| Desktop +80 ms | Same model/mesh remains; bat still equipped; ball has moved outward from the preserved origin. Catcher rises and starts to cover the hitter. | Follow-through now exists. Its visual readability is already compromised by foreground occlusion. |
| Desktop/mobile +180 ms | Hitter retains bat and follow-through state; root/yaw has begun blending toward the run. The standing catcher conceals most of the hitter's torso/hands in both view sizes. | **Major remaining composition/pose issue.** State continuity is supported, but the action the player should enjoy is hidden. |
| Desktop first stride, +260 ms | Same actor/model/mesh changes role to runner; bat is explicitly unequipped after the follow-through interval; body pose is blending into run. One matching actor is reported throughout the desktop sequence. | **Same-actor handoff supported by images and state records.** No duplicated hitter or immediate idle-runner replacement in the sampled transition. Whether bat removal and the blend feel smooth still requires continuous playback. |
| Desktop live field, +400 ms | Field camera is unobstructed; ball and departing runner remain visible; no large foreground AI marker. | Prior roof/oversized-marker improvements hold in this captured state. Full defensive-control and fly-ball cases remain untested by this sequence. |

The current sequence uses the same batter model and mesh IDs through batting, follow-through and running within each diagnostic context. The actor root/yaw progresses from the plate pose toward the first-base run, rather than spawning a new upright model at contact. Hand-grip diagnostics support attachment through the retained-bat samples. These numerical records support the observed state transition; they do not replace a close view or a continuous animation review.

### Remaining visual blockers

1. **Catcher occlusion during follow-through.** Compare `contact-desktop-impact.jpg` with `contact-desktop-follow-80ms.jpg`, `contact-desktop-follow-180ms.jpg` and `contact-mobile-follow-180ms.jpg`. The catcher rises into the center foreground and blocks the hitter's hands, torso and weight transfer. A bounded presentation correction may hold the low catcher pose through the 0.28-second plate dwell while preserving simulation/root travel, then blend into the actual field/run pose. That proposed fix is not yet inspected or approved. A manually locked plate camera also needs a bounded transition; it must not wait indefinitely for an automatic camera cut.
2. **Principal character/kit quality.** Foreground sleeves still read as capped rigid cylinders, cloth/pelvis transitions remain conspicuous, and the gloves/heads/uniform surfaces are simplified assemblies. These do not yet reproduce the target's expressive adult anatomy, shaped clothing and convincing leather/wood/cloth hierarchy. Better contact logic is progress, not final character art. A close three-quarter adult face and a bent/twisted full-body view are still missing.
3. **Hero park/material refinement.** The field is improved and readable in the supplied views, but its repeated checker pattern and the simple rows of brick facades/thin bleachers remain schematic. Refine the hero-visible green structural depth and material grouping after the principal action/character blockers; do not prioritize more crowd instances or distant decoration.
4. **Unsampled motion and play.** No continuous video proves cadence, foot planting, sliding, bat removal or camera-transition feel. No normal interactive performance, physical mobile readiness, complete defensive action or Arcade effect pass is supplied by these ten images. Maintain separate technical/gameplay gates.

### Immediate next acceptance package

For the catcher obstruction, rerun the same impact, +80 ms, +180 ms and first-stride desktop states and the +180 ms mobile state after the bounded presentation change. The hitter's hands, bat arc and upper-body turn must be readable; catcher root/AI behavior must remain intact. Include a manually locked plate case if its behavior differs from Auto. A camera revision, if needed, should use same-state before/after views and preserve control orientation; do not silently swap the hitter to the other side based on an unreviewed coordinate proposal.

After that correction, the highest-value art task is a dedicated **hero character and equipment pass** evaluated in this now-working contact sequence: continuous athletic outer silhouette, deliberate adult face, believable cloth over bent joints, shaped glove and hands, and controlled material contrast. This can be accomplished with original authored or procedural assets; the acceptance standard is the rendered result. Do not label a provider submission, model-generation success or asset manifest as final art acceptance.

