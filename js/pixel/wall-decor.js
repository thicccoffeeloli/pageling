/* ══════════════════════════════════════════════
   WALL DECOR — plants on the windowsill and picture frames on the wall.
   Everything here is a little text-art sprite: each character is one pixel, "." is see-through,
   and the legend says which colour each character is. Edit the art right in the strings.
   Depends on: pixel/engine (sprite), config/palette
══════════════════════════════════════════════ */

/* ── WINDOWSILL PLANTS ── */
const PLANT_LEGEND = {
  l: C.leafL, m: C.leafM, d: C.leafD, g: C.leafM, h: C.leafL,
  f: C.teaFloral, P: C.pot, Q: C.potD,
};

const FERN = [            // 9 wide
  "....l....",
  "..l.m.l..",
  ".l.mlm.l.",
  "..mlmlm..",
  ".mmmdmmm.",
  "...mdm...",
  ".PQQQQQP.",
  "..PPPPP..",
  "..PPPPP..",
  "...PPP...",
];

const CACTUS = [          // 7 wide
  "...f...",
  "..ghg..",
  "g.ghg.g",
  "g.ghg.g",
  "ggghggg",
  "..ghg..",
  "PQQQQQP",
  ".PPPPP.",
  ".PPPPP.",
  "..PPP..",
];

const SUCCULENT = [       // 7 wide
  "..l.l..",
  ".lmlml.",
  "lmmdmml",
  ".mmdmm.",
  "PQQQQQP",
  ".PPPPP.",
  ".PPPPP.",
  "..PPP..",
];

function drawSillPlants(L) {
  const { winX, winY, winR } = L;
  const base = winY + winR + 1;                           // the row just above the sill
  const put = (x, rows) => sprite(x, base - rows.length + 1, rows, PLANT_LEGEND);
  put(winX - 18, FERN);
  put(winX,      CACTUS);
  const sx = winX + 10;
  put(sx, SUCCULENT);
  // vine trailing from the succulent, down over the front of the sill
  [[7,-2,C.leafM],[8,-1,C.leafL],[8,0,C.leafM],[8,1,C.leafL],[9,2,C.leafM],[8,3,C.leafL],[8,4,C.leafM],[9,5,C.leafL]]
    .forEach(([dx, dy, col]) => p(sx + dx, base + dy, col));
}

/* ── PICTURE FRAMES ── */
const FRAME_LEGEND = {
  L: C.woodL, W: C.woodD,                       // frame
  n: C.sky1, m: C.moon, s: C.star,              // night scene
  g: C.leafM, G: C.leafD,                       // grass / hill
  b: '#3a5888', y: '#f8e070', e: '#4a7a28',     // landscape: sky, sun, grass
  c: C.bkP, r: C.mushR, w: C.white, t: C.stalkL // mushroom picture
};

const FRAME_MOON = [      // 9 x 12
  "LLLLLLLLL",
  "WnsnnnnnW",
  "WnnnmmnnW",
  "WnnnmnnnW",
  "WnnnnnsnW",
  "WnnnnnnnW",
  "WnnngggnW",
  "WnggggggW",
  "WgggggggW",
  "WGGGGGGGW",
  "WGGGGGGGW",
  "WWWWWWWWW",
];

const FRAME_LANDSCAPE = [ // 10 x 11 — the picture that used to sit behind the mushroom lamp
  "LLLLLLLLLL",
  "WbbbbbbbbW",
  "WbbbbybbbW",
  "WbbbybbbbW",
  "WbbbbbbbbW",
  "WeeeeeeeeW",
  "WeeeeeeeeW",
  "WeeeeeeeeW",
  "WeeeeeeeeW",
  "WeeeeeeeeW",
  "WWWWWWWWWW",
];

const FRAME_MUSHROOM = [  // 12 x 9
  "LLLLLLLLLLLL",
  "WccccccccccW",
  "WccrrrrrrccW",
  "WcrrwrrrwrcW",
  "WcrrrrrrrrcW",
  "WccccttccccW",
  "WccccttccccW",
  "WggggggggggW",
  "WWWWWWWWWWWW",
];

// The painting above the sofa (16 x 14): an apple, with a worm peeking out of it.
const APPLE_LEGEND = {
  L: C.woodL, W: C.woodD,                        // frame
  n: '#cfe0b8',                                  // pale green wall
  r: '#c0392b', h: '#e86050', d: '#7a1a18',      // apple, highlight, wormhole
  s: '#5a3a10', l: C.leafM,                      // stem, leaf
  w: '#8dc04a', k: C.black,                      // the worm and her eye
};
const POSTER_APPLE = [
  "LLLLLLLLLLLLLLLL",
  "WnnnnnnnnnnnnnnW",
  "WnnnnnnnsnllnnnW",
  "WnnnrrrrsrrrrnnW",
  "WnnrhhrrrrrrrnnW",
  "WnnrhrrrrrrrrnnW",
  "WnnrrrrrdddrrnnW",
  "WnnrrrrrdwwdrnnW",
  "WnnrrrrrdkwdrnnW",
  "WnnrrrrrdwwdrnnW",
  "WnnrrrrrrrrrrnnW",
  "WnnnrrrrrrrrnnnW",
  "WnnnnnrrrrnnnnnW",
  "WWWWWWWWWWWWWWWW",
];

// Free wall between the window and the posters: one frame left of the window, two right of it.
function drawWallFrames(L) {
  sprite(65,  24, FRAME_MOON,      FRAME_LEGEND);
  sprite(117, 23, FRAME_LANDSCAPE, FRAME_LEGEND);
  sprite(128, 27, FRAME_MUSHROOM,  FRAME_LEGEND);
}
