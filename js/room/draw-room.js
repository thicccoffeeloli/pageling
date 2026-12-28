/* ══════════════════════════════════════════════
   DRAW ROOM — the still parts of the room, in crayon: awning, walls, window, shelves, wall buttons, sofa, rug.
   Painted onto a hidden layer (room/scene.js) and only repainted when something changes.
   Depends on: room/crayon, pixel/sky-window (sky colours), pixel/moon (phase), calendar-wall (nearestUrgentBook),
               room/looks, room/layout
══════════════════════════════════════════════ */

const WOOD = '#c98a50', WOOD_L = '#e3b078', WOOD_IN = '#8a5530', PAPER = '#fffaec', DARK = '#4a2a1a';
const FLOOR_A = '#dda468', FLOOR_B = '#d2965a';
// layout.js counts in tenths of a drawing unit
const big = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'rows' ? v : v * 10]));

function floorRow(y, i) {
  colour(boxy(-20, y, 1840, 74, 60), i % 2 ? FLOOR_B : FLOOR_A, { angle: 0.02, gap: 13 });
  line(poly([[-20, y], [1820, y]], 120, false), '#a8703c', 6);
  for (let x = (i * 370) % 640 + 90; x < 1800; x += 640) line([[x, y + 4], [x + 2, y + 68]], '#a8703c', 5);
}
function drawShell(T) {
  const wall = boxy(-20, -20, 1840, RL.floorY * 10 + 20, 80);
  colour(wall, T.wall, { gap: 26, strong: 0.45 });
  for (let x = 60; x < 1800; x += 120) colour(boxy(x, -20, 58, 1580, 60), T.wall2, { angle: 1.5, gap: 14, strong: 0.6 });
  shape(boxy(-30, 1505, 1860, 58, 60), T.wallD, { angle: 0, w: 7 });
  for (let y = 1562, i = 0; y < 1980; y += 70, i++) floorRow(y, i);
  // awning: the mushroom cap, with a scalloped edge
  const edge = [[-40, -60], [1840, -60], [1840, 80]];
  for (let x = 1800; x > 0; x -= 200) edge.push([x, 92], ...oval(x - 100, 88, 97, 64, 0, 0.5).slice(1, -1));
  edge.push([0, 92], [-40, 80]);
  _g.save(); _g.translate(0, 16); _g.fillStyle = 'rgba(90,40,15,0.18)'; _g.fill(toPath(edge)); _g.restore();
  shape(edge, T.cap, { angle: 1.3, gap: 18, w: 11 });
  [[140, 44, 32], [385, 78, 24], [590, 32, 25], [845, 66, 33], [1120, 36, 25], [1310, 82, 23], [1560, 42, 33], [1735, 84, 18]]
    .forEach(([x, y, r]) => shape(oval(x, y, r * 1.15, r * 0.85), T.spot, { w: 5, ink: darker(T.cap) }));
}

/* ── BOOKCASES ── */
function drawBookcase(c, books, minW, maxW) {
  shape(boxy(c.x, c.y, c.w, c.h, 34), WOOD, { angle: 1.5 });
  const rowH = (c.h - 20) / c.rows, bottom = r => c.y + 14 + (r + 1) * rowH - 16;
  for (let r = 0; r < c.rows; r++) {
    const y = c.y + 18 + r * rowH;
    shape(boxy(c.x + 20, y, c.w - 40, rowH - 22, 30), WOOD_IN, { w: 6, angle: 0.1 });
  }
  let row = 0, x = c.x + 30, shown = 0;
  for (const book of books) {
    const w = Math.min(maxW, Math.max(minW, minW + (book.totalPages || 0) / 25)), wob = (bookColorIdx(book) * 3 + String(book.title).length) % 3;   // thick books look thick
    if (x + w > c.x + c.w - 24) { row++; x = c.x + 30; }
    if (row >= c.rows) break;
    const h = rowH - 44 - wob * 12, y = bottom(row) - h, col = lerpCol(bookColor(book), '#ffffff', 0.18);
    shape(boxy(x + 2, y, w - 5, h, 24), col, { w: 5, wob: 1.6, angle: 1.4, gap: 9 });
    [0.2, 0.78].forEach(f => line([[x + 7, y + h * f], [x + w - 9, y + h * f]], '#fff3d6', 5));
    x += w; shown++;
  }
  if (books.length > shown) { const t = '+' + Math.min(99, books.length - shown); shape(oval(c.x + c.w - 48, c.y + c.h - 48, 38, 30), PAPER, { w: 6, ink: DARK }); write(t, c.x + c.w - 48, c.y + c.h - 46, 44, DARK); }
}

/* ── WINDOW + CURTAINS ── */
function drawMoonDisc(x, y, r) {
  const phase = moonPhase(), lit = moonLit(phase), side = (phase < 0.5 ? 1 : -1) * (MOON_HEMISPHERE === 'south' ? -1 : 1);
  _g.fillStyle = 'rgba(255,248,210,0.16)'; _g.fill(toPath(oval(x, y, r, r)));
  if (lit < 0.02) return;
  // the lit half, plus or minus the bulge in the middle
  const bulge = (lit - 0.5) * 2 * r, pts = [];
  for (let a = -90; a <= 90; a += 15) pts.push([x + side * Math.cos(a * Math.PI / 180) * r, y + Math.sin(a * Math.PI / 180) * r]);
  for (let a = 75; a >= -75; a -= 15) pts.push([x - side * Math.cos(a * Math.PI / 180) * bulge, y + Math.sin(a * Math.PI / 180) * r]);
  colour(pts, '#fff2b8', { gap: 9 }); line(pts, '#d9bf72', 5, true);
}
function drawBigWindow(T, sky) {
  const { x: cx, y: cy, r } = big(RL.win), glass = oval(cx, cy, r + 6, r + 6);
  _g.save(); _g.clip(toPath(glass));
  const grad = _g.createLinearGradient(0, cy - r, 0, cy + r);
  [[0, sky.skyA], [0.45, sky.skyB], [1, sky.skyC]].forEach(([at, c]) => grad.addColorStop(at, sky.sunBig ? lerpCol(c, '#c4ecff', 0.5) : lerpCol(c, '#6a7ad8', sky.showStars ? 0.28 : 0)));
  _g.fillStyle = grad; _g.fillRect(cx - r - 10, cy - r - 10, r * 2 + 20, r * 2 + 20);
  scribble(glass, sky.sunBig ? lerpCol(sky.skyB, '#c4ecff', 0.5) : sky.skyB, { angle: -0.4, gap: 20, strong: 0.55 });
  if (sky.showSun) {
    const sx = cx - 105, sy = sky.sunBig ? cy - 110 : cy + 40;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; line([[sx + Math.cos(a) * 74, sy + Math.sin(a) * 74], [sx + Math.cos(a) * 102, sy + Math.sin(a) * 102]], '#f6b73c', 10); }
    shape(oval(sx, sy, 58, 58), '#ffd84e', { ink: '#e09a28' });
    if (sky.sunBig) [[90, -70], [140, 50]].forEach(([dx, dy]) => [[-44, 8, 34, 24], [0, -8, 44, 34], [44, 8, 34, 24]].forEach(([a, b, w, h]) => colour(oval(cx + dx + a, cy + dy + b, w, h), '#ffffff')));
  }
  if (sky.showMoon) drawMoonDisc(cx - 110, cy - 105, 58);
  const night = sky.showMoon ? 0.55 : sky.sunBig ? 0 : 0.25;
  [['#a4d873', 130, 0], ['#79bd58', 185, 2.2]].forEach(([col, base, ph]) => {
    const pts = [[cx + r + 40, cy + r + 40], [cx - r - 40, cy + r + 40]];
    for (let d = -r - 40; d <= r + 40; d += 40) pts.push([cx + d, cy + base + Math.sin(d / 75 + ph) * 28]);
    shape(pts, lerpCol(col, '#1c2a5a', night), { w: 7, angle: 0.2 });
  });
  _g.restore();
  // frame
  [[[cx, cy - r], [cx, cy + r]], [[cx - r, cy], [cx + r, cy]]].forEach(l => { const pt = poly(l, 70, false); line(pt, darker(WOOD), 32); line(pt, WOOD, 19); });
  const ring = oval(cx, cy, r + 14, r + 14); line(ring, darker(WOOD), 52, true); line(ring, WOOD, 37, true); line(oval(cx, cy, r + 20, r + 20, 0.55, 0.9), WOOD_L, 7);
  // sill + plants
  shape(boxy(cx - 345, cy + r + 18, 690, 46, 34), WOOD, { angle: 0 });
  [[-225, 'fern'], [228, 'cactus']].forEach(([dx, kind]) => {
    const x = cx + dx, y = cy + r + 18;
    if (kind === 'fern') [[-34, -96], [-14, -122], [12, -124], [36, -98], [-48, -70], [50, -72]].forEach(([a, b]) => { line([[x, y - 44], [x + a * 0.4, y + b * 0.75], [x + a, y + b]], '#4f9a3f', 13); });
    else { shape(oval(x, y - 86, 30, 44), '#86cf6a', { w: 7 }); [[-10, -100], [10, -84], [-8, -70], [12, -108]].forEach(([a, b]) => line([[x + a, y + b], [x + a + 5, y + b + 7]], '#3f7a34', 4)); shape(oval(x + 6, y - 132, 15, 11), '#ff9ab4', { w: 5 }); }
    shape(poly([[x - 40, y - 52], [x + 40, y - 52], [x + 30, y], [x - 30, y]], 20), '#e8895a', { w: 7 });
  });
  // curtains, gathered by a tie, then the rod
  const top = cy - r - 40, bottom = cy + r + 2, tie = top + (bottom - top) * 0.67;
  [-1, 1].forEach(s => {
    const X = d => cx + s * d;
    shape(poly([[X(392), top], [X(212), top], [X(232), top + 170], [X(312), tie], [X(268), bottom], [X(408), bottom + 6], [X(396), tie]], 44), T.curt, { angle: 1.5, gap: 20 });
    [[350, 368, 374], [300, 346, 336], [252, 326, 300]].forEach(([a, b, c]) => line([[X(a), top + 26], [X(a - 2), top + 190], [X(b), tie - 10], [X(c), bottom - 22]], T.curtD, 6));
    shape(boxy(Math.min(X(304), X(408)), tie - 14, 104, 28, 20), '#ffd45e', { w: 6 });
  });
  shape(boxy(cx - 425, top - 26, 850, 28, 40), WOOD, { angle: 0, w: 7 });
  [-436, 436].forEach(d => shape(oval(cx + d, top - 12, 25, 25), '#ffd45e', { w: 7 }));
}

/* ── THINGS ON THE WALL THAT ARE BUTTONS ── */
function drawLedge() {
  const { x, y, w } = big(RL.ledge);
  [x + 60, x + w - 60].forEach(bx => shape(poly([[bx - 14, y + 30], [bx + 14, y + 30], [bx + 4, y + 78], [bx - 6, y + 78]], 20), WOOD, { w: 6 }));
  shape(boxy(x, y, w, 36, 34), WOOD, { angle: 0 });
}
function drawLogPad() {
  const { x, y, w, h } = big(RL.log);
  shape(boxy(x, y, w, h, 30), PAPER, { ink: '#8a6a50', strong: 0.3 });
  for (let i = 24; i < w - 10; i += 32) line([[x + i, y - 14], [x + i + 2, y + 14]], '#7a6a64', 7);
  write('LOG', x + w / 2, y + 62, 72, '#d8382e');
  [[104, 118], [130, 96], [156, 62]].forEach(([dy, len]) => line([[x + 26, y + dy], [x + 26 + len / 2, y + dy + 2], [x + 26 + len, y + dy]], '#c9b490', 6));
  const pen = poly([[x + 128, y + 168], [x + 172, y + 74], [x + 196, y + 86], [x + 152, y + 178]], 24);
  shape(pen, '#ffc83e', { w: 6 }); shape([[x + 128, y + 168], [x + 152, y + 178], [x + 126, y + 200]], '#fbe0b8', { w: 5, wob: 0 });
}
function drawStatsBoard() {
  const { x, y, w, h } = big(RL.stats);
  line([[x + 40, y], [x + w / 2, y - 38], [x + w - 40, y]], '#7a4a24', 7);
  shape(boxy(x, y, w, h, 34), WOOD); shape(boxy(x + 13, y + 13, w - 26, h - 26, 34), '#3f7a68', { w: 6 });
  write('STATS', x + w / 2, y + 48, 58, PAPER);
  [28, 48, 36, 58, 74].forEach((v, i) => shape(boxy(x + 34 + i * 32, y + h - 20 - v, 23, v, 22), ['#ffc83e', '#a4e08a', '#ff8f80', '#9ad4f6', '#ffc83e'][i], { w: 4, wob: 1.5 }));
}
function drawDueCalendar() {
  const { x, y, w, h } = big(RL.due), book = nearestUrgentBook(), left = book ? daysUntilDeadline(book) : null;
  const col = left === null ? '#c9a27c' : left <= 1 ? '#e8483f' : left <= 3 ? '#f5a02c' : '#5cb055';
  shape(boxy(x, y, w, h, 36), PAPER, { ink: '#8a6a50', strong: 0.3 });
  shape(boxy(x, y, w, 88, 36), col);
  [x + 62, x + w - 62].forEach(rx => line([[rx, y - 26], [rx + 2, y + 24]], '#6a5a54', 13));
  write('DUE', x + w / 2, y + 52, 74, PAPER);
  write(left === null ? '– –' : left < 0 ? '!' : String(Math.min(99, left)), x + w / 2, y + 190, 150, lerpCol(col, '#4a1a10', 0.2));
}
function drawAddButton() {
  const { x, y } = big(RL.add);
  shape(oval(x, y, 50, 50), '#ffc23e'); line([[x - 24, y], [x + 24, y + 1]], DARK, 11); line([[x, y - 24], [x + 1, y + 24]], DARK, 11);
}
// Burning = fed today. Faded = today's goal is still waiting.
function drawFlame() {
  const x = RL.flame.x * 10 + 65, y = RL.flame.y * 10, lit = S.lastFedDate === today();
  shape(poly([[x + 4, y - 8], [x + 34, y + 44], [x + 48, y + 26], [x + 70, y + 88], [x + 48, y + 142], [x, y + 156], [x - 48, y + 142], [x - 70, y + 90], [x - 46, y + 36], [x - 26, y + 52]], 30), lit ? '#ff8a3a' : '#c9bdb0', { ink: lit ? '#b8401c' : '#7d7068' });
  shape(poly([[x + 2, y + 52], [x + 38, y + 100], [x + 28, y + 138], [x, y + 146], [x - 30, y + 138], [x - 38, y + 100]], 26), lit ? '#ffe27a' : '#efe6da', { w: 0 });
  write(String(S.streak), x, y + 106, S.streak > 99 ? 46 : 64, DARK);
}
// Mood dial: withering | starving | hungry | happy. The needle is drawn in scene.js.
function drawGauge() {
  const { x: cx, y: cy, r } = big(RL.gauge);
  const wedge = (a, b) => [[cx, cy], ...oval(cx, cy, r, r, 0.5 + a / 2, 0.5 + b / 2)];
  ['#f0665a', '#ffa654', '#ffdc62', '#92d66e'].forEach((c, i) => colour(poly(wedge(i / 4, (i + 1) / 4), 18), c));
  line(poly([...oval(cx, cy, r, r, 0.5, 1), [cx + r, cy + 6], [cx - r, cy + 6]], 26), darker(WOOD), 13, true);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (1 + (i + 0.5) / 4), x = cx + Math.cos(a) * r * 0.7, y = cy + Math.sin(a) * r * 0.7, c = [-10, -7, 0, 10][i];
    _g.fillStyle = DARK; [-13, 13].forEach(d => _g.fill(toPath(oval(x + d, y - 9, 5, 6))));
    stroke([[x - 14, y + 13 - c * 0.4], [x, y + 13 + c * 0.7], [x + 14, y + 13 - c * 0.4]], DARK, 6);
  }
}
function drawNeedle(mood, t) {
  const { x: cx, y: cy } = big(RL.gauge), i = Math.max(0, ['withering', 'starving', 'hungry', 'happy'].indexOf(mood));
  put(sticker('needle', [-30, -120, 60, 150], () => { shape([[-9, 0], [0, -112], [9, 0]], DARK, { w: 5, wob: 0 }); shape(oval(0, 0, 21, 21), '#ffd45e', { w: 7 }); }),
    cx, cy - 6, { turn: -Math.PI / 2 + (i + 0.5) * Math.PI / 4 + Math.sin(t * 2.4) * 0.05 });
}

/* ── FURNITURE ── */
function drawRug(T) {
  const at = (x, y) => poly([[60 + x * 1.1, 1690 + y], [1740 - x * 1.1, 1690 + y], [1785 - x, 1945 - y], [15 + x, 1945 - y]], 60);
  shape(at(0, 0), T.rugX, { angle: 0.1 }); shape(at(40, 28), T.rug, { angle: 0.1, gap: 18, w: 7 }); line(at(72, 48), T.rugL, 8, true);
  [190, 370, 560, 750, 940, 1120].forEach((x, i) => {
    const y = 1862;
    if (i % 2) shape(poly([[x, y - 44], [x + 16, y - 18], [x + 30, y + 14], [x, y + 32], [x - 30, y + 14], [x - 16, y - 18]], 20), '#ffdf62', { w: 6 });
    else shape(oval(x, y, 32, 30), '#ff6a58', { w: 6, ink: '#8a1f1a' });
    line([[x, y - 34], [x + 5, y - 56]], '#6a4424', 6); shape(oval(x + 21, y - 49, 15, 8), '#8fd05c', { w: 4 });
  });
}
function drawSofa(T) {
  const x = 400, y = 1230, w = 880, opt = { ink: T.sofaX, w: 10, gap: 20 };
  shadow(x + w / 2, 1795, w / 2 + 10, 20);
  [x + 90, x + w - 90].forEach(lx => shape(poly([[lx - 22, 1740], [lx + 22, 1740], [lx + 14, 1798], [lx - 14, 1798]], 20), WOOD, { w: 7 }));
  // back: two puffy cushions
  [[x + 66, 382], [x + 436, 382]].forEach(([bx, bw], i) => {
    shape(poly([[bx + 40, y + 4], [bx + bw / 2, y - 14], [bx + bw - 40, y + 4], [bx + bw, y + 60], [bx + bw, y + 410], [bx, y + 410], [bx, y + 60]], 60), T.sofa, opt);
    [[0.3, 120], [0.7, 120], [0.3, 250], [0.7, 250]].forEach(([f, dy]) => { if (i || f > 0) line([[bx + bw * f - 9, y + dy], [bx + bw * f + 9, y + dy + 2]], T.sofaD, 11); });
  });
  // seat + front
  shape(boxy(x + 80, 1700, w - 160, 58, 40), T.sofaD, { ...opt, angle: 0 });
  [x + 100, x + w / 2].forEach(sx => shape(poly([[sx, 1606], [sx + w / 2 - 100, 1606], [sx + w / 2 - 96, 1712], [sx - 4, 1712]], 46), T.sofaL, { ...opt, angle: 0.1 }));
  // rolled arms
  [x - 14, x + w - 132].forEach(ax => {
    shape(poly([[ax + 8, 1540], [ax + 138, 1540], [ax + 134, 1762], [ax + 12, 1762]], 46), T.sofa, opt);
    shape(oval(ax + 73, 1536, 80, 66), T.sofaL, opt);
    line(oval(ax + 73, 1536, 44, 34, 0.1, 0.95), T.sofaD, 8);
  });
}
function drawSideTable() {
  const { x, y, w } = big(RL.table);
  shadow(x + w / 2, y + 240, w / 2, 16);
  [x + 44, x + w - 44].forEach(lx => shape(boxy(lx - 15, y + 40, 30, 196, 40), WOOD, { angle: 1.5, w: 7 }));
  shape(boxy(x, y, w, 58, 36), WOOD_L, { angle: 0 });
}
function drawNest() {
  const x = PET_THINGS.bed.x * 10, y = PET_THINGS.bed.y * 10;
  shadow(x, y + 60, 165, 24);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 - Math.PI / 2; shape(oval(x + Math.cos(a) * 128, y + Math.sin(a) * 46, 38, 27), '#fff6ec', { ink: '#b59a8c', w: 6 }); }
  colour(oval(x, y, 122, 44), '#fff6ec'); shape(oval(x, y + 2, 100, 32), '#f7b3c6', { w: 6 });
}

function drawStillRoom() {
  const T = theme(), now = new Date(), active = S.books.find(b => b.id === S.activeBookId && !b.done), done = big(RL.done), reading = big(RL.reading);
  const parts = [
    () => drawBigWindow(T, getSkyForHour(now.getHours() + now.getMinutes() / 60)),
    () => write('Finished', done.x + done.w / 2, done.y - 42, 78, T.label), () => drawBookcase(done, S.books.filter(b => b.done), 36, 56),
    () => write('Reading', reading.x + reading.w / 2 + 22, reading.y - 46, 78, T.label), () => drawBookcase(reading, S.books.filter(b => !b.done && b !== active), 52, 84),
    drawAddButton, drawLedge, drawLogPad, drawStatsBoard, drawDueCalendar, drawFlame, drawGauge,
    () => drawRug(T), drawNest, drawSideTable, () => drawSofa(T),
  ];
  seed(1); drawShell(T);
  parts.forEach((draw, i) => { seed(i + 20); draw(); });       // each thing keeps its own wobble
}
