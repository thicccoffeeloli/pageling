/* ══════════════════════════════════════════════
   PAGE FLIP — when the worm turns a page: now and then, and a quick burst when you log pages (reading.js).
   The turning page itself is drawn by drawHeldBook in room/draw-worm.js.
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
