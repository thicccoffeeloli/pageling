/* ══════════════════════════════════════════════
   DRAW WORM (new room) — bigger Pageling: round glasses, bow tie, a tail that curls up on the sofa.
   She's built from a chain of circles, so moving one number in WORM_CHAIN bends her.
   Depends on: pixel/engine, worm.js (drawPixelPartyHat), page-flip, room/looks, room/layout
══════════════════════════════════════════════ */

// [x, y, radius] from the tail to the neck, relative to the centre of her head
const WORM_CHAIN = [[32, 14, 2.4], [30, 18, 3.2], [26, 22, 4.2], [20, 25, 5.2], [13, 26, 6.2], [6, 23, 6.8], [2, 16, 6.6]];

function drawRoomWorm(mood, frame, { party, asleep }) {
  const shown = asleep ? 'happy' : mood;                       // asleep she looks peaceful whatever her mood
  const c = roomWormColors(shown), L = look(), bow = ACCENTS[L.bow] || ACCENTS.purple, gl = ACCENTS[L.glasses] || ACCENTS.purple;
  const wilt = shown === 'withering' ? 6 : shown === 'starving' ? 2 : 0;
  const hop = party ? -Math.round(Math.abs(Math.sin(frame * 0.2)) * 3) : 0;
  const bob = shown === 'withering' ? 0 : Math.sin(frame * (asleep ? 0.04 : 0.08)) > 0 ? 1 : 0;
  const bx = RL.worm.x, by = RL.worm.y + hop, hx = bx - (wilt > 2 ? 2 : 0), hy = by + wilt + bob;

  // body, tail first; the tail tip sways
  WORM_CHAIN.forEach(([dx, dy, r], i) => {
    const sway = i < 2 && !wilt && !asleep ? Math.round(Math.sin(frame * 0.05) * 1.4) : 0;
    const x = bx + dx + sway, y = by + dy + (i === 6 ? wilt / 2 | 0 : i < 3 ? wilt : 0);
    disc(x, y, r + 1, r + 1, c.dark); disc(x, y, r, r, c.body);
    disc(x - 1, y - Math.round(r / 2), r * 0.45, r * 0.35, c.light);
  });

  if (asleep) {                                                // patchwork blanket over her body
    const b = WORM.blanket;
    disc(bx + 16, by + 25, 21, 10, b.stitch); disc(bx + 16, by + 25, 20, 9, b.fill);
    disc(bx + 15, by + 20, 14, 2.4, b.light);
    [[4, 23], [13, 27], [22, 22], [29, 27], [18, 31], [7, 30]].forEach(([dx, dy], i) => rect(bx + dx, by + dy, 4, 3, i % 2 ? b.dark : '#d98a78'));
  } else {                                                     // bow tie
    const y = by + 13 + (wilt / 2 | 0);
    [[-1, bow], [1, bow]].forEach(([s]) => {
      for (let i = 1; i <= 6; i++) { const h = 1 + Math.round(i * 0.5); rect(bx + 1 + s * i, y - h, 1, h * 2 + 1, bow.dark); if (i > 1 && i < 6) rect(bx + 1 + s * i, y - h + 1, 1, h * 2 - 1, bow.light); }
    });
    rect(bx, y - 2, 3, 5, bow.dark); p(bx + 1, y - 1, bow.light);
  }

  // head
  disc(hx, hy, 13, 12, c.dark); disc(hx, hy, 12, 11, c.body);
  disc(hx - 4, hy - 8, 4, 1.6, c.light); p(hx - 7, hy - 6, '#ffffff');
  _buf.fillStyle = WORM.cheeks;
  [[-10, 4], [7, 4]].forEach(([dx, dy]) => _buf.fillRect((hx + dx) * PX, (hy + dy) * PX, 4 * PX, 2 * PX));

  const blink = frame % 260 < 9;
  if (asleep) {
    [-6, 4].forEach(dx => { p(hx + dx - 1, hy, WORM.eye); rect(hx + dx, hy + 1, 3, 1, WORM.eye); p(hx + dx + 3, hy, WORM.eye); });
    rect(hx - 1, hy + 5, 3, 1, WORM.eye);
    const n = WORM.nightcap;                                   // night cap, flopping to the right
    disc(hx + 1, hy - 11, 9, 5, n.dark); disc(hx + 1, hy - 11, 8, 4, n.fill);
    disc(hx + 8, hy - 12, 5, 3, n.dark); disc(hx + 8, hy - 12, 4, 2, n.fill);
    disc(hx + 13, hy - 8, 2.4, 2.4, n.pompom); rect(hx - 9, hy - 9, 19, 3, n.light); rect(hx - 9, hy - 7, 19, 1, n.dark);
    drawZs(hx + 14, hy - 14, 2.6);
    return;
  }

  // round glasses with big eyes behind them
  [-6, 6].forEach(dx => {
    const ex = hx + dx, ey = hy - 2;
    disc(ex, ey, 5.6, 5.6, gl.dark); disc(ex, ey, 4.4, 4.4, '#fffdf4');
    if (shown === 'withering') { pline(ex - 2, ey - 2, ex + 2, ey + 2, WORM.eye); pline(ex + 2, ey - 2, ex - 2, ey + 2, WORM.eye); }
    else if (blink) rect(ex - 2, ey + 1, 5, 1, WORM.eye);
    else {
      const look = party ? 0 : -1;                             // glancing down at her book
      disc(ex + look, ey + (party ? 0 : 1), 2.3, 2.3, WORM.eye); p(ex + look - 1, ey + (party ? -1 : 0), '#ffffff');
      if (shown === 'starving') { rect(ex - 3, ey - 3, 7, 2, c.body); rect(ex - 4, ey - 1, 9, 1, c.dark); }   // heavy lids
    }
    p(ex - 3, ey - 5, gl.light); p(ex - 4, ey - 4, gl.light);
  });
  rect(hx - 1, hy - 3, 3, 1, gl.dark);

  // mouth
  const my = hy + 6;
  if (shown === 'happy') { rect(hx - 2, my, 5, 1, WORM.eye); rect(hx - 2, my + 1, 5, 1, '#c84a4a'); rect(hx - 1, my + 2, 3, 1, '#f08a8a'); p(hx - 3, my - 1, WORM.eye); p(hx + 3, my - 1, WORM.eye); }
  else if (shown === 'hungry') rect(hx - 2, my + 1, 5, 1, WORM.eye);
  else { rect(hx - 1, my, 3, 1, WORM.eye); p(hx - 2, my + 1, WORM.eye); p(hx + 2, my + 1, WORM.eye); }

  if (party) drawPixelPartyHat(hx - 1, hy - 4);
}

// The book she's holding, cover towards us. Its title is a real text element on top (room/ui.js, #cover-title).
function drawRoomBook(book, mood) {
  const { x, y, w, h } = RL.book, col = bookColor(book);
  const hi = lerpCol(col, '#ffffff', 0.3), lo = lerpCol(col, '#000000', 0.35);
  if (mood === 'withering') {                                  // dropped on the seat
    rect(x + 4, y + 19, 24, 7, INK); rect(x + 5, y + 20, 22, 2, col); rect(x + 6, y + 22, 21, 2, C.bkP); rect(x + 5, y + 24, 22, 1, col);
    return;
  }
  rect(x + 1, y - 3, w - 2, 5, INK); rect(x + 2, y - 2, w - 4, 3, C.bkP); rect(x + 2, y, w - 4, 1, C.spotD);     // pages
  rect(x - 1, y, w + 2, h + 1, INK);
  rect(x, y + 1, w, h - 1, col); rect(x, y + 1, w, 1, hi); rect(x, y + h - 1, w, 1, lo); rect(x, y + 1, 2, h - 1, lo);
  rectOutline(x + 4, y + 3, w - 6, h - 5, hi);
  const t = pageFlipProgress();
  if (t !== null) drawPageFlip(x, y - 2, w, t);
  const c = roomWormColors(mood);                              // her little hand on the edge
  disc(x + w, y + 16, 3.4, 3, c.dark); disc(x + w, y + 16, 2.4, 2, c.body); p(x + w - 1, y + 15, c.light);
}

function drawZs(x, y, speed) {
  const now = Date.now() / 1000;
  for (let k = 0; k < 3; k++) {
    const ph = (now / speed + k / 3) % 1;
    _buf.globalAlpha = Math.min(1, (1 - ph) * 1.6);
    ptext(x + Math.round(ph * 6), y - Math.round(ph * 9), 'z', INK);
    _buf.globalAlpha = 1;
  }
}

function drawSheep() {                                         // asleep on her ledge: tap her for hibernation
  const x = RL.ledge.x + 20, y = RL.ledge.y - 5, puff = Math.floor(Date.now() / 1100) % 2;
  const wool = [[-5, 0, 3.6], [5, 0, 3.6], [0, -1 - puff * 0.5, 5], [-3, -2, 3.4], [3, -2, 3.4]];
  wool.forEach(([dx, dy, r]) => disc(x + dx, y + dy, r + 1, r + 1, INK));
  wool.forEach(([dx, dy, r]) => disc(x + dx, y + dy, r, r, '#fdf8ec'));
  [[-2, -3], [2, -1], [5, 1], [-1, 1]].forEach(([dx, dy]) => rect(x + dx, y + dy, 2, 1, '#ddd2bc'));
  rect(x - 9, y + 4, 19, 1, INK);
  disc(x - 9, y + 1, 3.4, 2.8, '#3a3038'); rect(x - 7, y - 3, 3, 2, '#3a3038');
  rect(x - 11, y + 1, 2, 1, '#fdf8ec');                        // closed eye
  drawZs(x - 11, y - 6, 3);
}

function drawTea(frame, party) {
  const x = RL.table.x + 9, y = RL.table.y;
  if (party) {
    box(x - 1, y - 8, 15, 8, C.cakeSponge); rect(x, y - 8, 13, 3, C.cakeIcing); [1, 5, 10].forEach(d => p(x + d, y - 5, C.cakeIcing));
    rect(x + 6, y - 13, 1, 5, C.candleW); p(x + 6, y - 14 - ((frame >> 3) % 2), C.lanF); p(x + 6, y - 14, C.candleF);
    return;
  }
  rect(x - 2, y - 1, 15, 1, C.saucer);
  rect(x, y - 9, 10, 8, INK); rect(x + 1, y - 9, 8, 7, C.teaW); rect(x + 1, y - 9, 8, 2, C.teaT);
  rectOutline(x + 9, y - 7, 4, 4, INK); p(x + 3, y - 5, C.teaFloral); p(x + 6, y - 4, C.teaFloral);
  for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) {
    _buf.globalAlpha = 0.75 - i * 0.13;
    p(x + 3 + k * 3 + Math.round(Math.sin(frame * 0.06 + i + k * 2)), y - 11 - i, '#ffffff');
    _buf.globalAlpha = 1;
  }
}
