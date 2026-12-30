/* ══════════════════════════════════════════════
   DRAW ROOM — the still parts of the room. Nearly all of it is the hand-drawn layers in
   art/layers/; only the view, the books, the numbers and the party things are drawn by the app.
   Painted onto a hidden layer (room/scene.js) and only repainted when something changes.
   Depends on: room/crayon, pixel/sky-window (sky colours), pixel/moon (phase), calendar-wall (nearestUrgentBook),
               room/looks, room/layout, room/draw-worm (artLayer)
══════════════════════════════════════════════ */

const WOOD = '#c98a50', WOOD_L = '#e3b078', PAPER = '#fffaec', DARK = '#4a2a1a';
// layout.js counts in tenths of a drawing unit
const big = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * 10]));

// The first room keeps the drawing's own colours; the others recolour it.
const dyed = (T, col, light = 0.35) => T.asDrawn ? [] : [[col, 'color'], ['#ffffff', 'soft-light', light]];
// Draw a layer into a given box: x, y, w, h.
function fitLayer(s, x, y, w, h) { put(s, x - s.x * w / s.w, y - s.y * h / s.h, { sx: w / s.w, sy: h / s.h }); }

function drawShell(T) {
  _g.fillStyle = T.wall; _g.fillRect(0, 0, 1800, 1980);          // flat, like the drawing
  put(artLayer('floor'));
  _g.fillStyle = T.cap; _g.fillRect(0, 0, 1800, 40);              // behind the awning, so no wall peeks over it
  put(artLayer('awning', dyed(T, T.cap))); put(artLayer('awning-spots'));
}
function drawWord(name, T, x, y) { put(artLayer(name, [[T.label, 'source-atop']]), x, y); }

/* ── BOOKCASES ── */
// The drawn cases: where the shelves are inside them, in the drawing's own units.
const CASES = {
  done:    { art: 'shelf-5', rows: [22, 210, 400, 590, 778], rowH: 168 },
  reading: { art: 'shelf-3', rows: [22, 210, 398], rowH: 168 },
};
const _shelfBooks = { done: [], reading: [] };       // where each book was drawn (art pixels), for the hover info in room/ui.js
function drawBookcase(id, c, books, minW, maxW) {
  _shelfBooks[id] = [];
  const { art, rows, rowH } = CASES[id], s = artLayer(art), k = c.h / s.h, high = rowH * k;
  fitLayer(s, c.x, c.y, c.w, c.h);
  const left = c.x + 37 * c.w / s.w, right = c.x + c.w - 38 * c.w / s.w;
  let row = 0, x = left, shown = 0;
  for (const book of books) {
    const w = Math.min(maxW, Math.max(minW, minW + (book.totalPages || 0) / 25)), wob = (bookColorIdx(book) * 3 + String(book.title).length) % 3;   // thick books look thick
    if (x + w > right) { row++; x = left; }
    if (row >= rows.length) break;
    const h = high - 16 - wob * 12, y = c.y + rows[row] * k + high - h, col = lerpCol(bookColor(book), '#ffffff', 0.18);
    fitLayer(artLayer('spine', [[col, 'multiply']], 'spine-' + bookColorIdx(book)), x, y, w - 1, h); fitLayer(artLayer('spine-bands'), x, y, w - 1, h);
    _shelfBooks[id].push({ book, area: [x / 10, y / 10, w / 10, h / 10] });
    x += w; shown++;
  }
  if (books.length > shown) { const n = '+' + Math.min(99, books.length - shown); shape(oval(c.x + c.w - 52, c.y + c.h - 48, 38, 30), PAPER, { w: 6, ink: DARK }); write(n, c.x + c.w - 52, c.y + c.h - 46, 44, DARK); }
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
// Your own picture outside the window (Paint sheet), kept in the save (S.look.view), so it's private and syncs.
// Its bottom edge sits at the bottom of the window; where it's see-through, the sky shows (and the drawn clouds stay away). false = no picture.
let _view = null;
// Leaves only the land in a picture with a see-through sky: going up from the bottom, everything until the first cloud or gap.
function wipeClouds() {
  const cv = _g.canvas, W = cv.width, H = cv.height, all = _g.getImageData(0, 0, W, H), d = all.data;
  if (!d.some((v, i) => i % 4 === 3 && i < W * H && v < 20)) return;             // no see-through sky: an ordinary photo, leave it whole
  for (let x = 0; x < W; x++) {
    let y = H - 1;
    for (; y >= 0; y--) { const i = (y * W + x) * 4; if (y < H - 3 && (d[i + 3] < 200 || Math.min(d[i], d[i + 1], d[i + 2]) > 165)) break; }
    for (; y >= 0; y--) d[(y * W + x) * 4 + 3] = 0;
  }
  _g.putImageData(all, 0, 0);
}
function drawViewPicture(cx, cy, r, night, blue) {
  const src = look().view;
  if (!src) return false;
  if (!_view || _view.src !== src) { _view = new Image(); _view.onload = () => { _roomVersion++; }; _view.src = src; }
  if (!_view.complete || !_view.naturalWidth) return _view.complete ? false : true;       // still loading: just sky for a moment
  const w = r * 2 + 40, h = w * _view.naturalHeight / _view.naturalWidth;
  _g.imageSmoothingQuality = 'high';
  put(sticker('view', [0, 0, w, h], () => {
    _g.imageSmoothingQuality = 'high'; _g.drawImage(_view, 0, 0, w, h);
    if (!blue) wipeClouds();                                       // its clouds only belong in a blue sky
    _g.globalCompositeOperation = 'source-atop'; _g.globalAlpha = night * 1.2; _g.fillStyle = '#1c2a5a'; _g.fillRect(0, 0, w, h);      // darker in the evening
    _g.globalAlpha = 1; _g.globalCompositeOperation = 'source-over';
  }, blue + '|' + night + src.length + src.slice(-40)), cx - w / 2, cy + r + 8 - h);
  return true;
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
    if (sky.sunBig && !look().view) [[90, -70], [140, 50]].forEach(([dx, dy]) => [[-44, 8, 34, 24], [0, -8, 44, 34], [44, 8, 34, 24]].forEach(([a, b, w, h]) => colour(oval(cx + dx + a, cy + dy + b, w, h), '#ffffff')));
  }
  if (sky.showMoon) drawMoonDisc(cx - 110, cy - 105, 58);
  const [red, , blue] = sky.skyB.match(/\w\w/g).map(v => parseInt(v, 16)), isBlue = sky.showSun && blue - red > 90;      // a properly blue sky, not sunrise or sunset
  const night = sky.showMoon ? 0.55 : sky.sunBig ? 0 : 0.25;
  if (!drawViewPicture(cx, cy, r, night, isBlue)) [['#a4d873', 130, 0], ['#79bd58', 185, 2.2]].forEach(([col, base, ph]) => {
    const pts = [[cx + r + 40, cy + r + 40], [cx - r - 40, cy + r + 40]];
    for (let d = -r - 40; d <= r + 40; d += 40) pts.push([cx + d, cy + base + Math.sin(d / 75 + ph) * 28]);
    shape(pts, lerpCol(col, '#1c2a5a', night), { w: 7, angle: 0.2 });
  });
  _g.restore();
  put(artLayer('window-frame'));
  put(artLayer('plank'), 0, 8);                                    // the sill
  put(artLayer('curtains', dyed(T, T.curt, 0.6)));
  put(artLayer('curtain-rod'));
}

/* ── THINGS ON THE WALL THAT ARE BUTTONS ── */
function drawLedge() { const { x, y, w } = big(RL.ledge); fitLayer(artLayer('plank'), x, y, w, 56); }
function drawDueCalendar() {
  const { x, y, w } = big(RL.due), book = nearestUrgentBook(), left = book ? daysUntilDeadline(book) : null;
  put(artLayer('due'));
  const col = left === null ? '#b08c78' : left <= 1 ? '#c81e2c' : left <= 3 ? '#d8741a' : '#3f8a3a';
  write(left === null ? '– –' : left < 0 ? '!' : String(Math.min(99, left)), x + w / 2, y + 218, 200, col);
}
// Burning = fed today. Faded = today's goal is still waiting.
function drawFlame() {
  const { x, y, w } = big(RL.flame), lit = S.lastFedDate === today();
  put(artLayer('flame', lit ? [] : [['#8a8078', 'color'], ['#ffffff', 'source-atop', 0.3]]));
  write(String(S.streak), x + w * 0.46, y + 137, S.streak > 99 ? 46 : 68, DARK);
}
// Mood dial: withering | starving | hungry | happy. It was drawn pointing just above "right".
function drawNeedle(mood, t) {
  const { x, y } = big(RL.gauge), i = Math.max(0, ['withering', 'starving', 'hungry', 'happy'].indexOf(mood));
  put(sticker('needle', [-30, -40, 110, 70], () => put(artLayer('mood-needle'), -223, -1401)), x, y, { sx: 1.25, sy: 1.25, turn: 0.14 - Math.PI + (i + 0.5) * Math.PI / 4 + Math.sin(t * 2.4) * 0.05 });
}

/* ── FURNITURE ── */
const RUG_DOWN = 85;                          // the rug was drawn a little high; this sits it on the floor
function drawRug(T) {
  put(artLayer('rug', T.asDrawn ? [['#f2d7d4', 'multiply']] : [[T.rug, 'color'], [T.rug, 'multiply', 0.35]]), 0, RUG_DOWN);
  if (look().rug !== 'plain') put(artLayer('rug-apples'), 0, RUG_DOWN);
}
function drawSofa(T) {
  shadow(850, 1802, 460, 18);
  put(artLayer('sofa', [[T.sofa, 'color'], [T.sofaL, 'soft-light', 0.6]]));
  put(artLayer('sofa-legs'));
}
function drawSideTable() { shadow(214, 1808, 150, 14); put(artLayer('table')); }

// The things that keep still, back to front. (Sofa, table and pet things are in scene.js: they can stand in front of each other.)
function stillThings() {
  if (_here === 'gallery') return hangingDecor();
  const T = theme(), now = new Date(), done = big(RL.done), reading = big(RL.reading);
  const inHand = isHibernating() ? null : S.books.find(b => b.id === S.activeBookId && !b.done);     // asleep: her book waits on the shelf
  return {
    window: () => drawBigWindow(T, getSkyForHour(now.getHours() + now.getMinutes() / 60)),
    done: () => { drawWord('word-finished', T, 0, 0); drawBookcase('done', done, S.books.filter(b => b.done), 36, 56); },
    reading: () => { drawWord('word-reading', T, 0, 0); drawBookcase('reading', reading, S.books.filter(b => !b.done && b !== inHand), 52, 84); },
    add: () => put(artLayer('add-book')),
    ledge: drawLedge, log: () => put(artLayer('log')), stats: () => put(artLayer('stats')), due: drawDueCalendar, flame: drawFlame, gauge: () => put(artLayer('mood-board')),
    rug: () => drawRug(T),
    ...hangingDecor(),
  };
}
function drawStillThing(id) {
  const things = stillThings();
  seed(Object.keys(things).indexOf(id) + 20);                 // each thing keeps its own shading
  things[id]();
}
function drawStillRoom(except) {
  seed(1); drawShell(theme());
  if (_here === 'gallery') { drawRug(theme()); write('GALLERY', 900, 245, 108, theme().label); }
  Object.keys(stillThings()).forEach(id => { if (!except.includes(id)) atFurniture(id, () => drawStillThing(id)); });
}
