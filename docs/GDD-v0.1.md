# PENNANT SUMMER
## The Ray Culp Story — Game Design Document v0.1

Jalapeño Seed Productions • November 8, 2026 • Working title, not final branding

Status: preproduction design, storyboards and visual exploration. No playable build is represented by this document or its accompanying concept art.

## 1. The promise

Take the mound as a young Texan finding his place in Philadelphia, then take control of the whole ballclub. Pitch to the corners, drive a hanging pitch into the gap, turn a double play, and wave a runner home. A colorful, fast 3D arcade baseball game brings 1963 to life, with Ray Culp’s rookie season providing the personal thread.

The emotional arc is belonging: arrive as a prospect, earn trust, survive a bad outing, and become someone the crowd recognizes. The interaction is baseball. Story scenes introduce a playable situation and quickly give control back.

Design pillars:

- Immediate baseball pleasure: clear contact, responsive throwing, readable runners and satisfying outs.
- A whole team matters: Culp anchors the story; hitting, defense and managing the bench decide games.
- History supplies the circumstances; the player supplies the result.
- A lively 1963 world: vivid daylight, old urban parks, wool uniforms, wood bats and radio energy.
- One baseball engine, two rulesets: grounded Historical and spectacular Arcade.

## 2. Naming exploration

These are creative candidates, not availability or trademark clearance results.

| Candidate | Strength | Tradeoff |
|---|---|---|
| Pennant Summer | Memorable baseball identity that supports later seasons | Needs Ray subtitle to explain the personal story |
| Ray Culp Baseball | Direct, personal, classic cartridge feel | Strongest dependence on name/likeness arrangements |
| Summer of ’63: Baseball | Immediately communicates the period | Less distinctive and confines the brand to a year |
| Culp: The Big League Summer | Character and journey are clear | Longer and less naturally an arcade sports title |
| Big League Summer | Welcoming, energetic, easy to understand | Broad phrase; could be difficult to distinguish |
| From Austin to the Mound | Strong origin-story angle | Sounds more like a documentary than full baseball |

Recommended hierarchy: PENNANT SUMMER / The Ray Culp Story. Career chapter: Summer of ’63. The title is aspirational, not a claim that Philadelphia won the 1963 pennant. Keep the name configurable in menus, metadata and saves until selected.

## 3. Historical anchor and corrections

Initial research checked November 8, 2026. This is a starter evidence register, not a completed historical database.

| Item | Current evidence/status | Design consequence |
|---|---|---|
| Born in Elgin; attended high school in Austin; age 21 in rookie debut | Supported by SABR biography [1] | Texas origin card; avoid inventing a detailed childhood scene |
| April 10, 1963 debut against Cincinnati | SABR describes two relief innings and a win [1] | Career debut is a bullpen entrance, not a start |
| First four appearances in relief before rotation | Supported by SABR [1] | Progression includes relief work before starting |
| 14–11, 2.97 ERA, 176 strikeouts, five shutouts; All-Star | Supported by SABR [1] | Immutable historical comparison targets |
| Third in NL Rookie of the Year voting | Supplied brief; voting-table search supports it, original table still to archive [6] | Provisional until directly checked and captured |
| May 4 vs Houston: Philadelphia 7–0, Culp winning pitcher, Connie Mack Stadium | Baseball-Reference indexed box score [2]; direct page retrieval blocked | Strong prototype setting; confirm starting lineups and full pitching line before data lock |
| Connie Mack scoreboard | Electric scoreboard installed in 1956 [3] | Do not depict its main 1963 board as manually operated |
| 1963 strike zone | MLB historical timeline specifies shoulders-to-knees [4] | Use era-specific strike-zone data, not modern defaults |
| Stadium boundary measurements | Sources differ and reflect different dates [5] | Prototype geometry is explicitly approximate until reconciled |

All art is interpretive. Character likeness, uniform details, incidental numbers, wall distances, crowd density and generated HUD numbers in the artboards are not approved historical data. The concept board’s illustrated uniform number is not an instruction for Culp’s final jersey. Board 02 also introduces unapproved newspaper copy and “Opening Day” wording: replace that wording with “Major-league debut”; neither its newspaper masthead nor illustrated score is an archival claim. The authored storyboard tables below govern implementation, not generated incidental text.

## 4. First playable: Philadelphia vs Houston

Use the May 4 matchup as the basis for a three-inning exhibition with Culp starting. Display “Three-inning adaptation inspired by May 4, 1963.” Start 0–0. Do not compress the actual nine-inning score into scripted scoring or award a historical shutout for a three-inning result.

Two selectable teams, nine defenders each, complete batting orders, AI opponent and automated teammates. Philadelphia starts Culp; Houston starter and lineups are imported from the verified box score before content lock. Control the entire selected team. Culp player-lock is a later option, not the prototype’s only experience.

Deliver one playable urban park; Historical and Arcade toggles; batting, pitching, fielding and baserunning; simple bench and bullpen substitutions; retro HUD; desktop and mobile landscape controls; original crowd/umpire/announcer audio; pause, restart, settings and a result card. A tie after three innings continues into ordinary extra innings with no automatic runner.

Target first pitch within 30 seconds of selecting Play. Target typical match length 10–15 minutes, subject to playtesting. Never force the historical winner.

## 5. Core baseball design

### Pitching

Choose pitch, aim and time release. Aim controls intended location; release quality, fatigue and pitch command determine bounded error. No unavoidable random wildness at introductory difficulty. Pitch selection must be readable to the pitcher without exposing the opponent’s exact aim. Prototype repertoire is a gameplay placeholder until Culp’s 1963 repertoire is documented; do not import a later-career pitch by assumption.

### Batting

Move a contact target and choose contact swing, power swing or bunt. Timing determines early/pull versus late/opposite-field contact with handedness respected. Bat-ball alignment affects launch and quality. Power has a narrower timing/contact window. A clean hit gets a strong sound and brief visual emphasis without freezing control during live play.

### Fielding

Automatically select a plausible lead defender at contact, show a clear selection ring, allow manual switching, and let the player steer. Teammates cover bases and relay lanes. Throws use an explicit destination base and short timing mechanic. Assisted catching is the default; manual movement remains meaningful. No cinematic cuts during a live throw or uncertain catch. AI must neither teleport nor know future random outcomes.

### Baserunning

Default runners advance on obvious safe plays. Player can override, select an individual runner, advance or retreat, steal, and tag up. Show intended destination and a distinct selected-runner marker. Do not collapse multiple runners into a single uncontrolled “run” command. Force and tag states come from rules, not animation proximity alone.

### Rules and scoring

One authoritative state tracks inning half, count, outs, runners, batting order, substitutions, ball status and score. Support fair/foul decisions, walks, strikeouts, hit-by-pitch, catches, groundouts, force/tag outs, double plays, tag-ups, steals, home runs, ground-rule doubles, foul bunts, dropped-third-strike conditions, infield fly and walk-offs. Era-specific exceptions need sourced configuration. Pitchers bat; no designated hitter. No pitch clock, automatic extra-inning runner, universal modern replay system or modern three-batter minimum.

Store innings pitched as outs internally, not decimal fractions. A game event log drives box scores, commentary, replay and saves. Winning-pitcher attribution for the shortened exhibition uses an explicitly labeled arcade policy; do not count it toward historical season statistics.

## 6. Rulesets and difficulty

Historical mode removes special abilities and uses grounded ball flight. It still has responsive arcade controls and adjustable assists; “Historical” does not mean a slow broadcast simulation.

Arcade uses the same count, runners, scoring and outs. Proposed first abilities: Texas Heater (briefly faster pitch with clearer windup tell), Gap Rocket (powerful contact with a smaller success window), and Full Stretch (extended dive reach with recovery cost). All names/effects are inventions. None is a documented Culp technique.

Initial tuning proposal: one charge of each ability per team per three-inning match; no passive snowball meter. Activate before the action commits; show opponent-readable tells. Special effects cannot obscure the ball or strike zone. Misses and timing failures remain possible. Tune via testing rather than treating these limits as final balance.

Difficulty changes aim tolerance, AI reaction and decision quality, not the legal rules. Independent assists: auto-fielding, auto-running, pitch guide, wider batting window. Separate result labels by ruleset and assists.

## 7. Controls and camera

| Action | Keyboard/mouse proposal | Controller proposal | Mobile landscape proposal |
|---|---|---|---|
| Aim/move | WASD or pointer aiming | Left stick | Left virtual stick |
| Pitch/contact | Space | A | Large Pitch/Swing button |
| Power/bunt | Shift+Space / B | X / Y | Separate smaller Power/Bunt buttons |
| Select pitch | Q/E | Shoulder buttons | Three labeled pitch chips |
| Throw to base | Arrow keys mapped to diamond | Four face buttons mapped to diamond | Four-base diamond pad |
| Switch defender | Tab | LB | Switch button |
| Runner control | Select runner on HUD; advance/retreat commands | Select runner, RB/LB advance/retreat | Tap runner; Advance/Return |
| Special | F | RT | Ability button |

Mappings are contextual and remappable. Final bindings require an ergonomic pass, especially baserunning. Mobile buttons at least 48 CSS pixels, safe-area aware and outside the ball’s path. No gyro requirement, no hover-only features, no browser scrolling or text selection during active play. Audio begins only after a user gesture.

Batting camera: low behind home plate with unobscured release. Pitching: consistent reverse view or configurable shared plate view. At contact, transition rapidly to elevated field view retaining ball and relevant bases. Keep visual orientation consistent; camera transitions must not reverse movement input. Home-run camera only after the ball is dead or the result is certain, always skippable. Reduced-motion mode disables shake and dramatic cuts.

## 8. Storyboard A — opening career sequence

The first four shots are dramatized presentation, not reconstructed documented events. No invented spoken quotation is attributed to Ray, a coach or a teammate.

| Shot | Image and sound | Interaction / purpose |
|---|---|---|
| A1 — Texas roots, 4 seconds | Glove, ball and Austin newspaper-style title composition; quiet radio tuning | Identity card: Elgin-born, Austin-raised baseball prospect; skip available |
| A2 — Spring camp, 5 seconds | Young pitcher approaches a spring-training diamond carrying a canvas bag | Caption “Spring 1963”; arrival staging explicitly dramatized |
| A3 — Warm-up, 10–20 seconds | Close glove-to-ball cut becomes pitching camera | Throw three optional tutorial pitches; learn aim and release |
| A4 — Earn your place, playable | Short team scrimmage, a batter and a fielding play | Introduce hitting and defense immediately; fictional tutorial scenario |
| A5 — The call, 5 seconds | Bullpen gate and stadium crowd; date card April 10 | Historical anchor: relief debut vs Cincinnati; exact entry state loaded only after box-score verification |
| A6 — Your first batter, playable | Camera settles, UI appears, crowd recedes | Player decides the pitch; outcome is unscripted |
| A7 — The team answers, playable | Transition to Philadelphia at bat | Control teammates; winning is collective |
| A8 — Tomorrow’s paper, 5 seconds | Original newspaper-style result card | Actual player result, then separate historical note; continue regardless of failure |

The full opening targets less than 30 seconds of mandatory noninteractive material. Prototype goes straight to May 4-inspired exhibition; it does not require this career intro to ship.

## 9. Storyboard B — the baseball excitement loop

| Beat | Camera / feedback | Player decision |
|---|---|---|
| B1 Read the count | Plate view, count and runner diamond visible | Protect plate or swing for power |
| B2 Ball in the gap | Fast elevated reveal; white ball with subtle contrast halo | Choose lead fielder and route |
| B3 Race to second | Both ball and runner destination visible | Commit throw, relay or hold |
| B4 Slide and tag | Keep playable view until umpire decision | Time tag/runner retreat; no premature cinematic |
| B5 Turn the inning | Short result sting, batting order card | Return to offense immediately |
| B6 Big fly | Only after outcome is certain, follow ball over old brick roofs | Skip spectacle or enjoy it |

This sequence demonstrates possible gameplay, not actual May 4 events. A home run is not inserted into a historical game recap without evidence.

## 10. Career structure

Spring camp → relief opportunity → rotation role → May 4 landmark → All-Star stretch → September finish. Between games use a compact calendar, scorebook, standings and a short team note. No open-world travel or walking hub in initial scope.

Historical Journey locks documented dates and scenario starting conditions while allowing different on-field results. Alternate Season branches from the same starting roster and schedule; selections, standings and awards respond to results. A missed All-Star selection is a valid branch. Historical notes remain available, but do not pretend the player earned an event they missed.

Record historical baseline and player simulation separately. Never overwrite source data with a save. Training offers small skill-development choices; season progression rewards decisions rather than repetitive grinding. Team support affects wins, so assess Culp with multiple pitching measures. Later Phillies, Cubs and Red Sox chapters remain expansion scope.

## 11. Artboards and production direction

Board 01: visual language — hero batting view, provisional Ray character, glove/bat/cloth materials, fielding view, retro HUD and Arcade effect. Board 02: opening narrative and gameplay storyboard. Both are concept illustrations, not technical layouts or evidence for stadium geometry.

Selected direction: colorful 3D with SNES readability. Slightly exaggerated adult silhouettes and hands; bold poses; real-looking leather, wool, dirt and paint simplified into clean surfaces. Palette: cream #F3E3BC, red #A63232, green #265D43, navy #182B3A, blue #7BB9D1. No mandatory CRT blur, sepia grade or film scratches during play.

Connie Mack-inspired park: compact urban footprint, green steel, brick facade, tall outfield structures, electric scoreboard with clock. Prototype sponsors are original fictional businesses. Stadium dimensions and period uniform cuts require separate reference sheets before final modeling. Hand-operated numbers can inspire menu scorecards but must not falsely describe this park’s main scoreboard.

HUD keeps score, inning, outs, count, base occupancy and active player readable at phone size. Decorative vintage lettering belongs in titles; numerals use clean high-contrast type. Team color is reinforced by abbreviations and icon shape. Never communicate selected runner or strike feedback with color alone.

## 12. Audio

Layer crowd bed, reactive cheers, glove pops, wood contact, dirt footsteps, umpire calls and short original announcer phrases. A warm American sports-radio delivery, restrained mid-century phrasing and no imitation of a specific real broadcaster. Commentary reacts to actual game events. Fictional play-by-play is labeled original recreation in credits; it is not archival audio. Music and organ stings are original or cleared. Separate speech, music and effects sliders; subtitles and mute available.

## 13. Data and technical foundation

The original full technical work order was not included in this turn or resolved from available file search. This GDD does not silently replace its engine choice, repository conventions or phases. Reconcile them before implementation. The following contracts apply across engines.

Separate simulation, presentation, inputs, AI, historical content and persistence. Use fixed-step simulation, seeded randomness and serializable game state. Data-driven lineup/park/rules configuration enables complete seasons later. Add input recording and deterministic checks before committing to a multiplayer strategy; online networking is not promised in the first milestone.

Proposed records:

- Player: stable ID, sourced name, handedness, roster-date intervals, source statistics and separately labeled derived gameplay ratings.
- Appearance: game ID, date, opponent, venue, relief/start, entry state if known, outs recorded, runs/earned runs, walks, strikeouts, decision, sources and verification status.
- Park-season: boundary points, wall heights, ground rules, year, citations and uncertain measurements.
- Event: historical date, facts, source IDs, authored scene text, fiction label and branching conditions.
- Save: schema version, ruleset, assists, roster snapshot, seed, event log, career state and immutable baseline reference.

Each sourced field includes URL, retrieval date, status (verified/provisional/conflicted) and notes. Each derived rating includes formula/version and is never presented as a historical statistic. Do not invent pitch velocity or pitch-by-pitch data absent evidence.

Research backlog: entire 1963 Philadelphia roster with transaction dates; Houston matchup lineup; all Culp appearances; all NL clubs and parks; season standings and schedule; era rulebook; uniforms and equipment; supported rivalries; broadcast references; likeness and asset rights. Complete source ingestion separately from entertainment tuning.

## 14. Development gates and acceptance

These proposed gates supplement, rather than claim to reproduce, the missing original phases.

| Gate | Deliverable | Exit evidence |
|---|---|---|
| 0 — Preproduction | This GDD, boards, source register, title shortlist | Scope understood; unresolved items explicitly tracked |
| 1 — Baseball sandbox | Pitch/contact/field/run with placeholder players | A ball can be pitched, hit, fielded and thrown for a legal out |
| 2 — Complete match | Two teams, AI, innings, substitutions, result | Three innings and extras finish without softlock; box score agrees with events |
| 3 — Identity and feel | Park, characters, HUD, two rulesets, sound | Game readable and enjoyable on desktop and mobile |
| 4 — Career slice | Spring/debut/rotation/May 4 scenario chain | Fail-forward progression and separate history comparison work |
| 5 — Expansion | Seasons, more parks, derby, long toss, multiplayer | Each feature has its own tested delivery gate |

Meaningful checks: force-out versus tag-out cases; two-strike fouls and bunt fouls; third-out run timing; double plays; walk-off ending; substitution batting order; extra innings; save/resume; historical abilities disabled; mobile input cancellation; muted/background audio; full AI-vs-AI match completion. Playtest batting, pitching, fielding and baserunning manually on both input types. Provisional performance target: 60 fps desktop and 30 fps minimum on iPhone 14-class hardware, measured on an actual build.

First fun test: after one match, can a new player explain why contact was good/bad, identify the runner they controlled, and intentionally complete an out? Do they want a rematch? Do not expand history content until these answers are positive.

## 15. Decisions and next work

Proposed now: Pennant Summer working title; colorful 3D direction; May 4-inspired three-inning matchup; whole-team control; two distinct rulesets. Open: final title, approved likeness, original engine/technical requirements, precise park boundary and historical lineup ingestion. Rights review is a release dependency for real names, marks, likenesses and third-party assets, not an excuse to delay reversible prototype work with original placeholders.

Next implementation brief: reconcile original work order, build the baseball sandbox, then deliver a complete three-inning match before career cinematics. Next art pass: refine Ray from verified reference, build front/side/back character sheets, park reference sheet and actual mobile HUD wireframes. Generated concept lettering and field dimensions must never be copied as authoritative implementation data.

## Sources

[1] Mark Armour, SABR, Ray Culp: https://sabr.org/bioproj/person/ray-culp/

[2] Baseball-Reference, Houston at Philadelphia, May 4, 1963 (indexed result reviewed; direct retrieval blocked): https://www.baseball-reference.com/boxes/PHI/PHI196305040.shtml

[3] Philadelphia Athletics Historical Society, Shibe Park’s Scoreboard: https://www.philadelphiaathletics.org/shibe-parks-scoreboard/

[4] MLB historical strike-zone timeline: https://img.mlbstatic.com/mlb-images/image/upload/fl_attachment/mlb/rfrttnvie6buzhuhpeir.pdf

[5] Stadium research candidates: https://www.seamheads.com/ballparks/year.php?Year=1963 and https://sabr.org/bioproj/park/connie-mack-stadium-philadelphia/

[6] Original awards table pending direct verification: https://www.baseball-reference.com/awards/awards_1963.shtml
