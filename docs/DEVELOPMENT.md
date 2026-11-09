# Development gates

1. **Current 0.2:** imported 2D batting/pitching preview; working repository, build ZIP, itch draft and art specifications. Historical ruleset disables specials; Arcade enables them. This is not the complete first-playable milestone.
2. **Baseball engine:** move match state out of renderer, seeded simulation, nine-player lineups, live fielders, throws, tags/forces and controllable runners. Finish three legal innings against AI with substitutions and box score.
3. **3D playfield:** install a renderer selected with original technical work order, connect admitted GLBs, cameras, input, collisions and animation. Reuse the same authoritative match model. Maintain an original placeholder fallback while assets develop.
4. **1963 matchup:** verified Phillies/Houston rosters and Culp data; reconciled stadium boundary and era rules. Label shortened match clearly. Do not invent pitches, speed readings or historical dialog.
5. **Career:** spring training, relief debut, rotation progression, May 4 and season comparison. Preserve canonical historical baseline separately from player outcomes.
6. **Expansion:** seasons, other clubs/parks, derby, long toss, multiplayer. No multiplayer promises in 0.2.

Before calling gate 2 complete, play batting, fielding, baserunning and pitching manually on desktop and a phone. Test tag-up, third-out run timing, force/tag distinctions, walk-off, substitutions and extra innings. Original full technical order is still unresolved; this starter's canvas renderer is not a decision to abandon the 3D target.
