/* ══════════════════════════════════════════════
   DRAW ROOM — the still parts of the room, except the window (room/sky.js). Nearly all of it is the hand-drawn
   layers in art/layers/; only the books' places, the numbers and the shadows come from the app.
   Painted onto a hidden layer (room/scene.js) and only repainted when something changes.
   Depends on: room/crayon, room/art-layers, calendar (nearestUrgentBook), room/looks, room/layout, room/sky
══════════════════════════════════════════════ */

const PAPER = '#fffaec', DARK = '#4a2a1a';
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
    fitLayer(artLayer('spine', [[col, 'multiply']], 'spine-' + col), x, y, w - 1, h); fitLayer(artLayer('spine-bands'), x, y, w - 1, h);
    _shelfBooks[id].push({ book, area: [x / 10, y / 10, w / 10, h / 10] });
    x += w; shown++;
  }
  if (books.length > shown) { const n = '+' + Math.min(99, books.length - shown); shape(oval(c.x + c.w - 52, c.y + c.h - 48, 38, 30), PAPER, { w: 6, ink: DARK }); write(n, c.x + c.w - 52, c.y + c.h - 46, 44, DARK); }
}

/* ── THINGS ON THE WALL THAT ARE BUTTONS ── */
function drawLedge() { const { x, y, w } = big(RL.ledge); fitLayer(artLayer('plank'), x, y, w, 56); }
function drawDueCalendar() {
  const { x, y, w } = big(RL.due), book = nearestUrgentBook(), left = book ? daysUntilDeadline(book) : null;
  put(artLayer('due'));
  if (left === null) return;                                    // nothing due: a blank page
  const col = left <= 1 ? '#c81e2c' : left <= 3 ? '#d8741a' : '#3f8a3a';
  write(left < 0 ? '!' : String(Math.min(99, left)), x + w / 2, y + 218, 200, col);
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
  const T = theme(), done = big(RL.done), reading = big(RL.reading);
  const inHand = isHibernating() ? null : S.books.find(b => b.id === S.activeBookId && !b.done);     // asleep: her book waits on the shelf
  return {
    window: () => drawBigWindow(T),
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
