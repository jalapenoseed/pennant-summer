# Player base, 1963 — asset specification

Purpose: a reusable adult baseball player for both clubs, with a later approved Ray variant. Front/side/back references must agree before generation. The concept boards are style reference only; their face and jersey numbers are provisional.

Dimensions: 1.83 m neutral base (design choice, not a claim about Ray). Y-up, feet-center origin, skin and uniforms separate material slots. 12k triangles maximum LOD0, 6k/2k lower LODs; at most three materials and one 1024px atlas per kit. Texture body/uniform variation via tint masks rather than duplicate meshes. Wood, leather and cloth get readable broad texture shapes.

Reference-image prompt: “Full-body adult male baseball player in original 1963-inspired wool-look white red-pinstripe uniform, red cap without logo, stirrup socks, black cleats, expressive angular face, slightly enlarged hands for gameplay readability, colorful SNES-inspired 3D art direction, front side back orthographic turnarounds on neutral cream background, consistent proportions, neutral A-pose, no text, no jersey number, no baseball action pose, no modern synthetic gear.”

Negative prompt: “child, toddler, mascot, modern armor, modern helmet graphics, licensed logo, watermarks, extra limbs, fused fingers, bat intersecting hands, baked shadows, photoreal skin pores.”

For mesh generation use approved clean reference views and the same design constraints; do not embed a specific provider schema here. Right-handed pitching uses ball in right hand, glove in left. Left-handed variants mirror anatomy/rig controls deliberately, never mirror text or logos. Validate bat grip, shoulder deformation, cap/hair intersections, feet contact and skinning at gameplay camera distance.

Animation clips: idle, right-handed windup/release, left/right batting, running, high/low catches, right-handed throw, slide. Root motion policy must agree with the game engine before retargeting. No claim of authentic Culp mechanics until researched from suitable reference.
