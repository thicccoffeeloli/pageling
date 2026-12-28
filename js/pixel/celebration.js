/* ══════════════════════════════════════════════
   CELEBRATION — "you finished a book", drawn inside the pixel scene (no popup):
   pixel confetti, a "BOOK DONE!" banner, plus the hat (worm.js) and cake (furniture.js)
   which key off isCelebrating().  Click the scene to dismiss early.
   Depends on: pixel/engine, config/palette, config/settings (PARTY), config/text (PARTY_TEXT)
══════════════════════════════════════════════ */

let _celebration = null;   // { title, until, confetti[] } while a party is on

function startCelebration(title) {
  _celebration = {
    title,
    until: Date.now() + PARTY.ms,
    confetti: Array.from({ length: PARTY.count }, () => newConfetti(true)),
  };
}

function stopCelebration() { _celebration = null; }

function isCelebrating() {
  if (_celebration && Date.now() > _celebration.until) _celebration = null;
  return _celebration !== null;
}

function newConfetti(anywhere) {
  return {
    x: Math.random() * PW,
    y: anywhere ? Math.random() * PH : -2,
    vx: (Math.random() - 0.5) * 0.3,
    vy: 0.35 + Math.random() * 0.5,
    col: PARTY.colors[Math.floor(Math.random() * PARTY.colors.length)],
    phase: Math.random() * 6.28,
  };
}

function drawCelebration(frame) {
  if (!isCelebrating()) return;

  // confetti: square art-pixels, some 2 tall
  for (const c of _celebration.confetti) {
    c.y += c.vy;
    c.x += c.vx + Math.sin(frame * 0.1 + c.phase) * 0.15;
    if (c.y > PH) Object.assign(c, newConfetti(false));
    const x = Math.floor(c.x), y = Math.floor(c.y);
    p(x, y, c.col);
    if (c.phase > 3.2) p(x, y + 1, c.col);
  }
  drawCelebrationBanner();
}

function drawCelebrationBanner() {
  const line1 = PARTY_TEXT.headline;
  const line2 = fitText(_celebration.title.toUpperCase(), 128);
  const w = Math.max(textWidth(line1), textWidth(line2)) + 12, h = 21;
  const x = Math.floor((PW - w) / 2), y = 24;

  rect(x - 1, y - 1, w + 2, h + 2, C.woodD);          // frame
  rect(x, y, w, h, C.posterBg);
  rect(x, y, w, 1, C.woodL);
  [[x + 1, y + 2], [x + w - 2, y + 2], [x + 1, y + h - 2], [x + w - 2, y + h - 2]]
    .forEach(([sx, sy]) => p(sx, sy, C.woodL));       // corner studs
  ptext(x + Math.floor((w - textWidth(line1)) / 2), y + 4,  line1, C.amber);
  ptext(x + Math.floor((w - textWidth(line2)) / 2), y + 12, line2, C.posterMint);
}
