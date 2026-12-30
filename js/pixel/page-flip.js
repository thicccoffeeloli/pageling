/* ══════════════════════════════════════════════
   PAGE FLIP — the worm turns a page now and then, and flips a quick burst when you log pages.
   Her book is seen from behind, so a page turn shows as a little paper flap that arcs over the top
   edge of the book from left to right.
   Depends on: pixel/engine, config/palette. Called from pixel/worm.js (drawPixelBook) and reading.js.
══════════════════════════════════════════════ */

const FLIP_IDLE_MS  = 700;    // a lone page turn
const FLIP_SLOW_MS  = 600;    // a single turn after logging pages
const FLIP_QUICK_MS = 330;    // each turn in a burst
let _flipT0 = null;                          // when the current turn started (null = not turning)
let _flipMs = FLIP_IDLE_MS;                  // how long the current turn takes
let _flipsLeft = 0;                          // queued turns still to come
let _flipQuick = false;
let _nextIdleFlip = Date.now() + 4000;       // when she next turns a page on her own

// Queue n page turns (logReading calls this: more pages read = more turns).
function queuePageFlips(n) {
  _flipsLeft += n;
  _flipQuick = _flipsLeft > 1;
}

// How far through a page turn we are right now (0..1), or null when no page is turning.
function pageFlipProgress() {
  const now = Date.now();
  if (_flipT0 !== null && (now - _flipT0 >= _flipMs || now < _flipT0)) {      // that turn is finished (or the clock was put back)
    _flipT0 = null;
    _nextIdleFlip = now + 5000 + Math.random() * 5000;          // next idle turn in 5-10 s
  }
  if (_flipT0 === null) {
    if (_flipsLeft > 0) { _flipsLeft--; _flipMs = _flipQuick ? FLIP_QUICK_MS : FLIP_SLOW_MS; _flipT0 = now; }
    else if (now >= _nextIdleFlip) { _flipMs = FLIP_IDLE_MS; _flipT0 = now; }
    else return null;
  }
  return (now - _flipT0) / _flipMs;
}

// Draw the flap for progress t. (bx, by) = top-left of the book, w = book width.
function drawPageFlip(bx, by, w, t) {
  const HALF = 6;                                               // flap half-width
  const cx = bx + 3 + Math.round(t * (w - 6));                  // sweeps left -> right
  const lift = Math.round(Math.sin(Math.PI * t) * 3);           // rises, then settles back down
  if (lift < 1) return;
  const heights = [];
  for (let dx = -HALF; dx <= HALF; dx++) {
    const x = cx + dx;
    if (x < bx + 1 || x > bx + w - 2) continue;
    const h = Math.round(lift * (1 - (dx / (HALF + 1)) ** 2));  // rounded bump
    if (h < 1) continue;
    heights.push([x, h]);
  }
  heights.forEach(([x, h]) => rect(x, by - h - 1, 1, h + 1, C.black));   // outline first,
  heights.forEach(([x, h]) => {
    rect(x, by - h, 1, h, C.bkP);                                        // then the paper
    p(x, by - h, C.spotD);                                               // darker top edge
  });
}
