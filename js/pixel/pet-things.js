/* ══════════════════════════════════════════════
   PET THINGS — the little pet's fluffy bed, food bowl of leafy greens, and water bottle.
   PET_THINGS says where they stand; pet.js works out where she stands to use each one from that.
   Depends on: pixel/engine (fillEllipse, sprite), config/palette
══════════════════════════════════════════════ */

const PET_THINGS = {
  bed:    { x: 26,  y: 119 },               // centre of the bed
  bowl:   { x: 92,  baseY: 122 },           // left edge and bottom row of the food bowl (12 wide, 7 tall)
  bottle: { x: 112, y: 100 },               // top-left of the water bottle stand (17 wide, 23 tall; floor row = y + 22)
};

/* ── FLUFFY BED ── */
function drawPetBed() {
  const { x: cx, y: cy } = PET_THINGS.bed;
  fillEllipse(cx, cy + 1, 11, 4, C.shadow);                          // soft shadow on the floor
  // fluffy rim: lit on top, shaded underneath
  for (let dy = -5; dy <= 5; dy++) for (let dx = -11; dx <= 11; dx++) {
    if ((dx / 10) ** 2 + (dy / 4) ** 2 > 1) continue;
    p(cx + dx, cy + dy, dy > 0 ? C.bedRimD : C.bedRimL);
  }
  fillEllipse(cx, cy, 7, 2.5, C.bedIn);                              // the cosy cushion in the middle
  for (let i = 0; i < 18; i++) {                                     // bumpy edge = fluff
    const a = i / 18 * Math.PI * 2;
    p(Math.round(cx + Math.cos(a) * 10.5), Math.round(cy + Math.sin(a) * 4.5), i % 2 ? C.bedRim : C.white);
  }
  [[-5, -3], [4, -3], [-8, 0], [8, 1], [-3, 3], [5, 3]].forEach(([dx, dy]) => p(cx + dx, cy + dy, C.white));   // tufts
}

/* ── FOOD BOWL OF LEAFY GREENS ── */
const BOWL_LEGEND = {
  l: C.leafL, m: C.leafM, d: C.leafD,        // the greens
  R: C.bowlRim, B: C.bowl, Q: C.bowlD,       // bowl: rim, body, shaded base
};
const BOWL_ART = [                            // 12 wide
  "....l.l.l...",
  "..l.mlmlm.l.",
  ".lmlmdmlmlm.",
  ".mmdmlmmdmm.",
  "RRRRRRRRRRRR",
  ".BBBBBBBBBB.",
  "..QQQQQQQQ..",
];
function drawPetBowl() {
  const { x, baseY } = PET_THINGS.bowl;
  sprite(x, baseY - BOWL_ART.length + 1, BOWL_ART, BOWL_LEGEND);
}

/* ── WATER BOTTLE ON A WOODEN STAND ── */
// A glass bottle hanging upside-down from a post, with a metal spout at pet-head height.
function drawPetBottle() {
  const { x: ox, y: oy } = PET_THINGS.bottle;
  const base = oy + 22;                                              // floor row
  // stand: base plate + post
  rect(ox + 7, base - 1, 10, 2, C.woodD); rect(ox + 7, base - 1, 10, 1, C.woodL);
  rect(ox + 11, oy + 2, 2, base - 1 - (oy + 2), C.woodM);
  rect(ox + 11, oy + 2, 1, base - 1 - (oy + 2), C.woodL);
  // clamps from the post to the bottle
  rect(ox + 9, oy + 3, 3, 2, C.woodD); rect(ox + 9, oy + 8, 3, 2, C.woodD);
  // the bottle: glass outline, air at the top, water below (it hangs upside-down)
  rect(ox + 4, oy, 6, 12, C.glass);
  rect(ox + 5, oy + 1, 4, 10, C.glassAir);
  rect(ox + 5, oy + 5, 4, 6, C.water);
  rect(ox + 5, oy + 1, 1, 4, C.white);                               // shine
  // cap + spout (metal), pointing left at head height
  rect(ox + 5, oy + 12, 4, 1, C.metalD);
  rect(ox + 3, oy + 13, 6, 1, C.metal);
  p(ox + 2, oy + 13, C.white);
  // a drip now and then
  const phase = (Date.now() / 1000) % 4;
  if (phase < 0.5) p(ox + 2, oy + 14 + Math.floor(phase * 8), C.water);
}
