/* ══════════════════════════════════════════════
   DRAW ROOM — the still parts of the new room: awning, walls, window, shelves, wall buttons, sofa, rug.
   These are painted once onto a hidden layer (see room/scene.js) and only repainted when something changes.
   Depends on: pixel/engine, sky-window, moon, wall-decor (plants), calendar-wall (nearestUrgentBook),
               room/looks, room/layout
══════════════════════════════════════════════ */

const INK = '#2e1a12';

// A filled ellipse without the single-pixel tips fillEllipse() leaves on whole-number sizes.
function disc(cx, cy, rx, ry, col) { fillEllipse(Math.round(cx), Math.round(cy), rx + 0.3, ry + 0.3, col); }

// Runs a drawing function, then paints a dark outline round whatever it drew. (Gives the shared pet
// sprites the same outlined look as the rest of this room, without changing them for the classic page.)
function outlined(draw) {
  const px = new Map(), under = [], real = p;
  p = (x, y, col) => { if (col.startsWith('rgba')) under.push([x, y, col]); else px.set(x + ',' + y, [x, y, col]); };
  try { draw(); } finally { p = real; }
  under.forEach(a => p(...a));
  px.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (!px.has((x + dx) + ',' + (y + dy))) p(x + dx, y + dy, INK); }));
  px.forEach(a => p(...a));
}

// A box with a dark outline, a lit top edge and a shaded bottom edge.
function box(x, y, w, h, col, line = INK) {
  rect(x, y, w, h, line);
  rect(x + 1, y + 1, w - 2, h - 2, col);
  rect(x + 1, y + 1, w - 2, 1, lerpCol(col, '#ffffff', 0.3));
  rect(x + 1, y + h - 2, w - 2, 1, lerpCol(col, '#000000', 0.2));
}
function pline(x0, y0, x1, y1, col) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) p(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col);
}
function centreText(cx, y, str, col) { ptext(Math.round(cx - textWidth(str) / 2), y, str, col); }

function drawShell(T) {
  rect(0, 0, PW, RL.floorY, T.wall);
  for (let x = 6; x < PW; x += 12) rect(x, 0, 6, RL.floorY, T.wall2);           // striped wallpaper
  rect(0, RL.floorY - 5, PW, 5, T.wallD);                                         // skirting board
  rect(0, RL.floorY - 5, PW, 1, lerpCol(T.wallD, '#ffffff', 0.35));
  // floorboards (css/room.css carries the same colours on below the scene)
  for (let y = RL.floorY; y < PH; y++) {
    const row = Math.floor((y - RL.floorY) / 7), edge = (y - RL.floorY) % 7 === 0;
    rect(0, y, PW, 1, edge ? '#7d4d28' : row % 2 ? '#9a6538' : '#a26c3d');
    for (let x = (row * 37) % 60; x < PW; x += 60) p(x, y, '#7d4d28');
  }
  // awning: the mushroom cap, with a scalloped edge
  const S_W = 20;
  for (let x = 0; x < PW; x++) {
    const u = (x % S_W) - S_W / 2 + 0.5, drop = 9 + Math.round(6 * Math.sqrt(Math.max(0, 1 - (u / (S_W / 2)) ** 2)));
    rect(x, 0, 1, drop, T.cap);
    rect(x, drop - 2, 1, 2, T.capD);
    rect(x, drop, 1, 2, lerpCol(T.wall, '#000000', 0.18));                        // shadow on the wall
  }
  rect(0, 0, PW, 1, lerpCol(T.cap, '#ffffff', 0.25));
  [[14, 4, 3], [38, 7, 2], [58, 3, 2], [84, 6, 3], [112, 3, 2], [131, 7, 2], [156, 4, 3], [174, 8, 1]]
    .forEach(([x, y, r]) => { disc(x, y, r + 0.4, r * 0.8, T.spot); });
}

/* ── BOOKCASES ── */
function bookcaseLayout(c, books, minW, maxW) {           // which spine goes where; books that don't fit are counted
  const out = [], rowH = (c.h - 3) / c.rows;
  let row = 0, x = c.x + 3;
  for (const book of books) {
    const w = Math.round(Math.min(maxW, Math.max(minW, minW + (book.totalPages || 0) / 250)));   // thick books look thick
    if (x + w > c.x + c.w - 3) { row++; x = c.x + 3; }
    if (row >= c.rows) break;
    const h = Math.round(rowH) - 5 - (bookColorIdx(book) * 3 + String(book.title).length) % 3;
    out.push({ book, x, y: Math.round(c.y + 2 + (row + 1) * rowH) - 2 - h, w, h });
    x += w;
  }
  return { spines: out, extra: books.length - out.length };
}
function drawBookcase(c, books, minW, maxW) {
  box(c.x, c.y, c.w, c.h, C.woodL);
  rect(c.x + 2, c.y + 2, c.w - 4, c.h - 4, C.woodD);
  const rowH = (c.h - 3) / c.rows;
  for (let r = 1; r <= c.rows; r++) {
    const y = Math.round(c.y + 2 + r * rowH) - 2;
    rect(c.x + 1, y, c.w - 2, 2, '#a87038'); rect(c.x + 1, y, c.w - 2, 1, '#c89050');
  }
  const { spines, extra } = bookcaseLayout(c, books, minW, maxW);
  spines.forEach(({ book, x, y, w, h }) => {
    const col = bookColor(book);
    rect(x, y, w, h, lerpCol(col, '#000000', 0.45));
    rect(x, y, w - 1, h, col);
    rect(x, y, 1, h, lerpCol(col, '#ffffff', 0.35));
    rect(x + 1, y + 2, Math.max(1, w - 2), 1, C.bkP); rect(x + 1, y + h - 3, Math.max(1, w - 2), 1, C.bkP);
  });
  if (extra > 0) { const t = '+' + Math.min(99, extra); rect(c.x + c.w - textWidth(t) - 5, c.y + c.h - 11, textWidth(t) + 2, 7, INK); ptext(c.x + c.w - textWidth(t) - 4, c.y + c.h - 10, t, C.bkP); }
}

/* ── WINDOW + CURTAINS ── */
function drawBigWindow(T, sky) {
  const { x: cx, y: cy, r } = RL.win;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (dx * dx + dy * dy > r * r) continue;
    const t = (dy + r) / (r * 2);
    p(cx + dx, cy + dy, t < 0.45 ? lerpCol(sky.skyA, sky.skyB, t / 0.45) : lerpCol(sky.skyB, sky.skyC, (t - 0.45) / 0.55));
  }
  const inside = (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  if (sky.showSun) {
    const sx = cx - 10, sy = sky.sunBig ? cy - 11 : cy + 5;
    glow(sx, sy, 14, '255,240,160', 0.5);
    disc(sx, sy, 5.4, 5.4, sky.sunCol);
    disc(sx - 1, sy - 1, 2.4, 2.4, '#ffffff');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; [8, 9].forEach(d => p(Math.round(sx + Math.cos(a) * d), Math.round(sy + Math.sin(a) * d), sky.sunCol)); }
    if (sky.sunBig) [[cx + 9, cy - 6], [cx + 13, cy + 5]].forEach(([x, y]) => {
      disc(x, y, 6, 1.6, '#ffffff'); disc(x - 1, y - 2, 3, 1.8, '#ffffff');
    });
  }
  if (sky.showMoon) drawMoon(cx - 11, cy - 10, moonPhase());
  // rolling hills
  const night = sky.showMoon ? 0.65 : sky.sunBig ? 0 : 0.3;
  [[12, '#7fb05a', 0.11, 0], [17, '#5c9044', 0.16, 2]].forEach(([base, col, f, ph]) => {
    for (let dx = -r; dx <= r; dx++) {
      const top = base + Math.round(Math.sin(dx * f + ph) * 2.5);
      for (let dy = top; dy <= r; dy++) if (inside(cx + dx, cy + dy)) p(cx + dx, cy + dy, lerpCol(col, '#101830', night));
    }
  });
  // frame: ring + cross bars
  for (let d = -r; d <= r; d++) { rect(cx - 1, cy + d, 2, 1, C.woodL); p(cx + 1, cy + d, C.woodD); rect(cx + d, cy, 1, 2, C.woodL); p(cx + d, cy + 2, C.woodD); }
  for (let dy = -r - 3; dy <= r + 3; dy++) for (let dx = -r - 3; dx <= r + 3; dx++) {
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > r - 0.5 && d <= r + 3) p(cx + dx, cy + dy, d > r + 2 ? INK : d < r + 0.5 ? C.woodD : C.woodL);
  }
  // sill + plants
  box(cx - 34, cy + r + 1, 68, 5, C.woodL);
  sprite(cx - 27, cy + r - 8, FERN, PLANT_LEGEND);
  sprite(cx + 18, cy + r - 8, CACTUS, PLANT_LEGEND);
  // curtains, gathered by a tie, then the rod
  const top = cy - r - 4, bottom = cy + r - 1;
  for (let y = top; y <= bottom; y++) {
    const t = (y - top) / (bottom - top);
    const width = Math.round(t < 0.68 ? 17 - 9 * (t / 0.68) ** 2 : 8 + 5 * ((t - 0.68) / 0.32));
    [-1, 1].forEach(side => {
      const outer = cx + side * (38 + Math.round(t * 2));
      for (let i = 0; i < width; i++) {
        const fold = Math.floor(i / width * 9) % 3;
        p(outer - side * i, y, i === 0 || i === width - 1 ? T.curtD : fold === 0 ? T.curtL : fold === 1 ? T.curt : T.curtD);
      }
    });
  }
  const tieY = Math.round(top + (bottom - top) * 0.68);
  rect(cx - 40, tieY, 9, 2, C.lanL); rect(cx + 32, tieY, 9, 2, C.lanL);
  rect(cx - 42, top - 2, 85, 3, C.woodD); rect(cx - 42, top - 2, 85, 1, C.woodL);
  disc(cx - 43, top - 1, 2.4, 2.4, C.lanL); disc(cx + 43, top - 1, 2.4, 2.4, C.lanL);
}

/* ── THINGS ON THE WALL THAT ARE BUTTONS ── */
function drawLedge() {
  const { x, y, w } = RL.ledge;
  box(x, y, w, 4, C.woodL);
  rect(x + 4, y + 4, 2, 3, C.woodD); rect(x + w - 6, y + 4, 2, 3, C.woodD);
}
function drawLogPad() {
  const { x, y, w, h } = RL.log;
  box(x, y, w, h, '#fbf3dd');
  for (let i = 2; i < w - 2; i += 3) { p(x + i, y - 1, INK); p(x + i, y, '#d8d8e0'); }
  centreText(x + w / 2, y + 4, 'LOG', '#a02c24');
  [11, 13, 15].forEach((dy, i) => rect(x + 3, y + dy, [11, 9, 6][i], 1, '#c8b48c'));
  // pencil tucked over the corner
  for (let i = 0; i < 9; i++) { const px = x + w - 5 + i * 0.5 | 0, py = y + h - 3 - i; rect(px, py, 3, 1, i < 2 ? '#f0d0a0' : i > 7 ? '#e88a9a' : '#f0b030'); }
  p(x + w - 5, y + h - 2, INK);
}
function drawStatsBoard() {
  const { x, y, w, h } = RL.stats;
  pline(x + 3, y - 1, x + w / 2, y - 4, C.woodD); pline(x + w - 4, y - 1, x + w / 2, y - 4, C.woodD);
  box(x, y, w, h, '#2f5145', C.woodL); rectOutline(x - 1, y - 1, w + 2, h + 2, INK);
  centreText(x + w / 2, y + 2, 'STATS', C.bkP);
  [2, 4, 3, 5, 7].forEach((v, i) => rect(x + 3 + i * 3 + (i > 0 ? i * 0.4 | 0 : 0), y + h - 2 - v, 2, v, ['#f0a832', '#6fcf97', '#e8705c', '#8ac0f0', '#f0a832'][i]));
}
function drawDueCalendar() {
  const { x, y, w, h } = RL.due;
  const book = nearestUrgentBook(), left = book ? daysUntilDeadline(book) : null;
  const col = left === null ? C.calNone : left <= 1 ? C.calUrgent : left <= 3 ? C.calSoon : C.calSafe;
  rect(x + 2, y + h, w - 2, 2, 'rgba(0,0,0,0.15)');
  box(x, y, w, h, '#fbf3dd');
  rect(x + 1, y + 1, w - 2, 8, col);
  [x + 5, x + w - 7].forEach(rx => { rect(rx, y - 3, 2, 6, INK); p(rx, y - 2, '#d8d8e0'); });
  centreText(x + w / 2, y + 3, 'DUE', '#fff8e8');
  const big = left === null ? '--' : left < 0 ? '!' : String(Math.min(99, left));
  ptextScaled(Math.round(x + (w - textWidthScaled(big, 2) + 1) / 2), y + 13, big, col, 2);
  rect(x + 1, y + h - 3, w - 2, 1, '#ddc9a0');
}
function drawAddButton() {
  const { x, y } = RL.add;
  disc(x, y, 5.4, 5.4, INK); disc(x, y, 4.4, 4.4, C.amber);
  rect(x - 2, y, 5, 1, INK); rect(x, y - 2, 1, 5, INK);
}

const FLAME_ART = [
  "......o......", ".....oo......", ".....ooo..o..", "..o.oooo..oo.", "..oooooo.ooo.", ".ooooooooooo.",
  ".oooooyooooo.", "ooooyyyyoooo.", "oooyyyyyyyooo", "oooyyyyyyyooo", "oooyyyyyyyooo", "oooyyyyyyyooo",
  ".ooyyyyyyyoo.", "..ooyyyyyoo..", "....ooooo....",
];
// Burning = fed today. Faded = today's goal is still waiting.
function drawFlame() {
  const { x, y } = RL.flame, lit = S.lastFedDate === today();
  const shadow = { o: INK, y: INK };
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => sprite(x + dx, y + dy, FLAME_ART, shadow));
  sprite(x, y, FLAME_ART, lit ? { o: '#ee6a28', y: '#ffd257' } : { o: '#a89a86', y: '#ddd2bc' });
  centreText(x + 6.5, y + 8, String(S.streak), INK);
}

// Mood dial: withering | starving | hungry | happy, with a needle.
function drawGauge() {
  const { x: cx, y: cy, r } = RL.gauge, cols = ['#c0453a', '#e8873c', '#f0c84c', '#7dbb58'];
  for (let dy = -r; dy <= 1; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > r + 0.4) continue;
    const i = Math.max(0, Math.min(3, Math.floor((Math.PI - Math.atan2(Math.max(0, -dy), dx)) / (Math.PI / 4))));
    p(cx + dx, cy + dy, d > r - 1 || dy === 1 ? INK : d > r - 2 ? C.woodL : cols[i]);
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI - (i + 0.5) * Math.PI / 4, fx = Math.round(cx + Math.cos(a) * 11.5), fy = Math.round(cy - Math.sin(a) * 11);
    p(fx - 1, fy - 1, INK); p(fx + 1, fy - 1, INK);
    const curve = [-1, -1, 0, 1][i];
    p(fx - 1, fy + 1 - (curve < 0 ? -1 : 0), INK); p(fx, fy + 1 + (curve > 0 ? 1 : 0), INK); p(fx + 1, fy + 1 - (curve < 0 ? -1 : 0), INK);
  }
}
function drawGaugeNeedle(mood, frame) {
  const { x: cx, y: cy } = RL.gauge, i = Math.max(0, ['withering', 'starving', 'hungry', 'happy'].indexOf(mood));
  const a = Math.PI - (i + 0.5) * Math.PI / 4 + Math.sin(frame * 0.04) * 0.07;
  pline(cx, cy - 1, cx + Math.cos(a) * 9, cy - 1 - Math.sin(a) * 9, INK);
  disc(cx, cy - 1, 2.3, 2.3, INK); p(cx, cy - 2, C.lanL);
}

/* ── FURNITURE ── */
const RUG_LEGEND = { r: '#e8584a', h: '#ff9a84', g: '#8ab020', s: '#5a3a10', y: '#f4cf58', o: '#fff0b8' };
const RUG_ART = [["..sg.", ".rsr.", "rhrrr", "rrrrr", ".rrr."], ["..s..", ".yy..", ".oyy.", "yoyyy", ".yyy."]];
function drawRoomRug(T) {
  const y0 = 167, y1 = 194;
  for (let y = y0; y <= y1; y++) {
    const inset = Math.round((y1 - y) * 0.38), x0 = 4 + inset, w = PW - 8 - inset * 2;
    const border = y <= y0 + 1 || y >= y1 - 1;
    rect(x0, y, w, 1, border ? T.rugX : T.rug);
    if (!border) { rect(x0, y, 2, 1, T.rugX); rect(x0 + w - 2, y, 2, 1, T.rugX); }
    if (y === y0 + 4 || y === y1 - 3) rect(x0 + 5, y, w - 10, 1, T.rugL);
  }
  rect(4, y1 + 1, PW - 8, 1, 'rgba(0,0,0,0.25)');
  for (let i = 0; i < 9; i++) if (i !== 6 && i !== 7) sprite(16 + i * 18, 184, RUG_ART[i % 2], RUG_LEGEND);
}

function drawRoomSofa(T) {
  const { x, y, w } = RL.sofa;
  const seatY = y + 35, base = y + 51;
  rect(x + 2, base + 5, w - 4, 2, 'rgba(0,0,0,0.25)');
  [x + 8, x + w - 12].forEach(lx => { rect(lx, base, 4, 6, INK); rect(lx + 1, base, 2, 5, C.woodL); });
  // back, rounded at the top, in two cushions
  rect(x + 7, y + 1, w - 14, 40, T.sofaX); rect(x + 9, y, w - 18, 1, T.sofaX);
  rect(x + 8, y + 1, w - 16, 39, T.sofa); rect(x + 9, y + 1, w - 18, 2, T.sofaL);
  rect(x + w / 2, y + 3, 1, 34, T.sofaD);
  [x + w * 0.28 | 0, x + w * 0.72 | 0].forEach(bx => [10, 22].forEach(by => { p(bx, y + by, T.sofaX); p(bx, y + by - 1, T.sofaL); }));
  rect(x + 8, seatY - 3, w - 16, 3, T.sofaD);
  // seat + front
  rect(x + 7, seatY, w - 14, 17, T.sofaX);
  rect(x + 8, seatY + 1, w - 16, 6, T.sofaL); rect(x + 8, seatY + 6, w - 16, 2, T.sofa);
  rect(x + 8, seatY + 8, w - 16, 7, T.sofaD); rect(x + w / 2, seatY + 1, 1, 7, T.sofaD);
  // rolled arms
  [x, x + w - 14].forEach(ax => {
    rect(ax + 1, y + 24, 12, 28, T.sofaX); rect(ax + 2, y + 25, 10, 26, T.sofa);
    disc(ax + 6.5 | 0, y + 25, 7, 6, T.sofaX); disc(ax + 6, y + 25, 6, 5, T.sofaL);
    disc(ax + 6, y + 25, 3.4, 2.8, T.sofa); disc(ax + 6, y + 25, 1.4, 1.2, T.sofaX);
    rect(ax + 2, y + 49, 10, 2, T.sofaD);
  });
}

function drawSideTable() {
  const { x, y, w } = RL.table;
  rect(x + 1, y + 23, w, 2, 'rgba(0,0,0,0.25)');
  [x + 3, x + w - 7].forEach(lx => { rect(lx, y + 6, 4, 18, INK); rect(lx + 1, y + 6, 2, 17, C.woodL); });
  box(x, y, w, 7, C.woodL); rect(x + 5, y + 3, 9, 1, C.woodM); rect(x + 18, y + 4, 7, 1, C.woodM);
}

function drawNest() {
  const { x, y } = PET_THINGS.bed;
  disc(x, y + 3, 16, 5, 'rgba(0,0,0,0.12)');
  disc(x, y, 16, 7, INK); disc(x, y, 15, 6, C.bedRimD); disc(x, y - 1, 14, 5, C.bedRimL);
  disc(x, y, 10, 3.2, C.bedIn);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; p(Math.round(x + Math.cos(a) * 13), Math.round(y + Math.sin(a) * 4.6), i % 2 ? C.white : C.bedRimD); }
}

function drawStillRoom() {
  const T = theme(), now = new Date();
  const active = S.books.find(b => b.id === S.activeBookId && !b.done);
  drawShell(T);
  drawBigWindow(T, getSkyForHour(now.getHours() + now.getMinutes() / 60));
  centreText(RL.done.x + RL.done.w / 2, RL.done.y - 8, 'FINISHED', T.label);
  drawBookcase(RL.done, S.books.filter(b => b.done), 3, 5);
  centreText(RL.reading.x + RL.reading.w / 2 + 3, RL.reading.y - 9, 'READING', T.label);
  drawBookcase(RL.reading, S.books.filter(b => !b.done && b !== active), 5, 8);
  drawAddButton();
  drawLedge(); drawLogPad(); drawStatsBoard(); drawDueCalendar(); drawFlame(); drawGauge();
  drawRoomRug(T); drawNest(); drawSideTable(); drawRoomSofa(T);
}
