/* ══════════════════════════════════════════════
   DRAW PET — the little chinchilla, the sheep, and the pet's bowl and water bottle, in crayon.
   How she behaves is in pixel/pet.js. Depends on: room/crayon, pixel/pet, room/draw-worm (drawZs)
══════════════════════════════════════════════ */

const FUR = '#c39a78', FUR_L = '#f0d8bd', FUR_INK = '#6b4630';

// Facing right, feet at (0, 0).
function drawPetPose(pose) {
  const up = pose === 'walk2' ? 8 : 0, dip = pose === 'eat' ? 26 : 0;
  shape(poly([[-58, -40], [-98, -62], [-108, -100], [-84, -112], [-66, -84], [-46, -66]], 22), FUR, { ink: FUR_INK, w: 7 });
  const feet = pose === 'walk1' ? [[-44, 0], [34, -4]] : pose === 'walk2' ? [[-20, -4], [16, 0]] : [[-28, 0], [26, 0]];
  feet.forEach(([x, y]) => shape(oval(x, y - 7, 20, 10), FUR_L, { ink: FUR_INK, w: 6 }));
  shape(oval(-6, -56 - up, 60, 50), FUR, { ink: FUR_INK, w: 7 });
  colour(oval(14, -44 - up, 30, 30), FUR_L);
  const hx = 28, hy = -104 - up + dip;
  [[-24, -46], [22, -50]].forEach(([dx, dy]) => { shape(oval(hx + dx, hy + dy, 22, 27), FUR, { ink: FUR_INK, w: 7 }); colour(oval(hx + dx, hy + dy + 3, 11, 15), '#f3b3a6'); });
  shape(oval(hx, hy, 47, 40), FUR, { ink: FUR_INK, w: 7 });
  colour(oval(hx + 12, hy + 12, 30, 21), FUR_L);
  _g.fillStyle = '#2c1a12';
  [[-6, -6], [28, -6]].forEach(([dx, dy]) => _g.fill(toPath(oval(hx + dx, hy + dy, 6, 8))));
  _g.fill(toPath(oval(hx + 13, hy + 7, 6, 4.5)));
  stroke([[hx + 4, hy + 15], [hx + 9, hy + 19], [hx + 13, hy + 13], [hx + 18, hy + 19], [hx + 23, hy + 15]], '#2c1a12', 4);
  colour(oval(hx - 18, hy + 11, 9, 6), '#f39c8c'); colour(oval(hx + 38, hy + 11, 7, 6), '#f39c8c');
}
function drawPetCurled() {
  shape(oval(-62, -30, 26, 20), FUR, { ink: FUR_INK, w: 7 });
  shape(oval(0, -46, 78, 46), FUR, { ink: FUR_INK, w: 7 });
  [[20, -66], [58, -64]].forEach(([x, y]) => shape(oval(x, y, 16, 20), FUR, { ink: FUR_INK, w: 6 }));
  shape(oval(40, -34, 40, 31), FUR, { ink: FUR_INK, w: 7 });
  colour(oval(44, -24, 26, 17), FUR_L);
  [[26, -34], [56, -34]].forEach(([x, y]) => stroke([[x - 8, y], [x, y + 6], [x + 8, y]], '#2c1a12', 4.5));
  _g.fillStyle = '#2c1a12'; _g.fill(toPath(oval(42, -24, 5, 4)));
}
const PET_BOX = [-125, -200, 230, 215];
function drawPetNow(party, t) {
  const s = _pet, x = s.x * 10, y = s.y * 10, walking = s.mode === 'walk';
  shadow(x, y - 2, 62, 13);
  if (s.mode === 'sleep' || (s.mode === 'couch' && s.nap === 'sleep')) {
    put(sticker('pet-curl', PET_BOX, drawPetCurled), x, y, { sy: 1 + Math.sin(t * 2) * 0.03 });
    drawZs(x + 50, y - 90, 2.4, 44);
    return;
  }
  const quick = s.speed > 20 ? 20 : 12, wave = Math.sin(s.t * quick);
  const pose = s.mode === 'eat' ? 'eat' : walking ? (wave > 0 ? 'walk1' : 'walk2') : 'sit';
  const lift = s.lift * 10 + (party ? Math.abs(Math.sin(t * 9)) * 28 : walking ? Math.abs(wave) * 14 : 0);
  const munch = s.mode === 'eat' ? Math.abs(Math.sin(s.t * 8)) * 0.05 : 0;
  put(sticker('pet-' + pose, PET_BOX, () => drawPetPose(pose)), x, y - lift, { sx: s.face < 0 ? -1 : 1, sy: 1 - munch + Math.sin(t * 2.4) * 0.012 });
}

function drawBowl() {
  [[18, -62, -0.5], [44, -80, -0.1], [72, -76, 0.2], [100, -64, 0.5]].forEach(([x, y, a], i) => {
    const c = Math.cos(a), s = Math.sin(a);
    shape(oval(0, 0, 15, 32).map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), i % 2 ? '#7cc455' : '#a0dc6c', { w: 5 });
  });
  shape(poly([[-6, -52], [126, -52], [106, 0], [14, 0]], 22), '#7ab8e8');
  line([[6, -34], [60, -30], [114, -34]], '#d9f0ff', 6);
}
function drawBottle() {
  shape(boxy(70, 212, 100, 20, 20), '#c98a50', { w: 7 }); shape(boxy(112, 10, 20, 206, 24), '#c98a50', { w: 7 });
  shape(boxy(28, 0, 72, 126, 28), '#e4f6ff', { ink: '#5b8fb0', w: 7 });
  colour(boxy(35, 52, 58, 68, 24), '#7cc8f4'); line([[36, 54], [64, 49], [92, 54]], '#4b9cce', 5);
  [28, 92].forEach(y => line([[96, y], [118, y]], '#7a4a24', 11));
  shape(poly([[46, 128], [84, 128], [78, 146], [30, 150], [28, 138], [46, 138]], 14), '#c4ccd4', { w: 6 });
}

function drawSheepSticker() {                                   // asleep on her shelf: tap her for hibernation
  const wool = [[-52, 4], [-34, -34], [6, -46], [46, -32], [58, 6], [28, 24], [-14, 26]];
  wool.forEach(([x, y]) => shape(oval(x, y, 33, 31), '#fffaf0', { ink: '#8a7a6c', w: 8 }));
  colour(oval(4, -6, 62, 40), '#fffaf0');
  [[-14, -22], [26, -16], [2, 8], [44, 6]].forEach(([x, y]) => line(oval(x, y, 11, 8, 0.05, 0.7), '#d9ccba', 5));
  shape(oval(-88, 8, 34, 27), '#5a4a55', { ink: '#33262e', w: 7 });
  shape(oval(-60, -16, 17, 9), '#5a4a55', { ink: '#33262e', w: 6 });
  stroke([[-104, 6], [-96, 12], [-88, 7]], '#fffaf0', 5);
}
function drawSheep(t) {
  const x = RL.ledge.x * 10 + 220, y = RL.ledge.y * 10 - 48;
  put(sticker('sheep', [-135, -90, 240, 160], drawSheepSticker), x, y, { sy: 1 + Math.sin(t * 1.7) * 0.02 });
  drawZs(x - 110, y - 40, 3, 50);
}
