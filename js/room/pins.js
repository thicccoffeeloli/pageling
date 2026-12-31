/* ══════════════════════════════════════════════
   PINS — the four notes, the feeding card and the notepad can hang anywhere on the pinboard ("Move things", or the arrow keys).
   Saved in S.look.pins, e.g. "phone:paint": [0.5, 1] = halfway across the board, right at the bottom. A phone and a
   laptop have differently shaped boards, so each shape remembers its own places. Not in there = its usual place.
   Depends on: room/ui ($, bothRooms), room/looks (look, setLook), room/arrange (arranging, rememberPlaces)
══════════════════════════════════════════════ */

const BOARD = document.querySelector('.board'), CARD = document.querySelector('.card-shadow'), PAD = document.querySelector('.notepad');
const PINS = { card: CARD, pad: PAD, ...Object.fromEntries([...document.querySelectorAll('.board-notes button')].map(b => [b.dataset.sheet, b])) };
const PIN_EDGE = { top: 13, side: 6, bottom: 8 };                                  // how close to the frame (the pin sticks out at the top)
let _pinDrag = null;
const _pinAt = {};                                                                 // where each one hangs now: { x, y, w, h, tx, ty, zoom }

const boardShape = () => ['both', 'wide'].find(c => document.documentElement.classList.contains(c)) || 'phone';
const pinKey = id => boardShape() + ':' + id;
const otherPins = () => Object.fromEntries(Object.entries(look().pins || {}).filter(([k]) => !k.startsWith(boardShape() + ':')));      // the other shapes' places
const between = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function savedPin(id) {
  const at = (look().pins || {})[pinKey(id)];
  return Array.isArray(at) && at.length === 2 && at.every(Number.isFinite) ? at.map(v => between(v, 0, 1)) : null;
}
// The space a pin can be in, for something this big.
function pinSpace({ w, h }) {
  const x = PIN_EDGE.side, y = PIN_EDGE.top;
  return { x, y, w: Math.max(0, BOARD.clientWidth - w - x * 2), h: Math.max(0, _boardH - h - y - PIN_EDGE.bottom) };
}
let _boardH = 0;
function hangPin(id, x, y) {
  const at = _pinAt[id], s = pinSpace(at);
  at.x = between(x, s.x, s.x + s.w); at.y = between(y, s.y, s.y + s.h);
  PINS[id].style.translate = `${(at.x - at.homeX) / at.zoom}px ${(at.y - at.homeY) / at.zoom}px`;
}
function placePins() {
  if (_pinDrag) return;
  Object.values(PINS).forEach(el => { el.style.translate = ''; });
  const b = BOARD.getBoundingClientRect(), left = b.left + BOARD.clientLeft - BOARD.scrollLeft, top = b.top + BOARD.clientTop - BOARD.scrollTop;
  _boardH = Math.max(BOARD.clientHeight, BOARD.scrollHeight);
  Object.entries(PINS).forEach(([id, el]) => {
    const r = el.getBoundingClientRect(), x = r.left - left, y = r.top - top;
    _pinAt[id] = { x, y, homeX: x, homeY: y, w: r.width, h: r.height, zoom: r.width / el.offsetWidth || 1 };
  });
  Object.keys(PINS).forEach(id => {
    const saved = savedPin(id), s = pinSpace(_pinAt[id]);
    if (saved) hangPin(id, s.x + saved[0] * s.w, s.y + saved[1] * s.h);
  });
}
function savePin(id) {
  const { x, y } = _pinAt[id], s = pinSpace(_pinAt[id]), part = (v, from, size) => size ? Math.round((v - from) / size * 1e4) / 1e4 : 0;
  rememberPlaces();
  setLook('pins', { ...look().pins, [pinKey(id)]: [part(x, s.x, s.w), part(y, s.y, s.h)] });
}

Object.entries(PINS).forEach(([id, el]) => {
  el.addEventListener('click', e => { if (arranging()) { e.stopPropagation(); e.preventDefault(); } }, true);      // moving, not opening
  el.addEventListener('dragstart', e => e.preventDefault());                       // (the browser would drag the picture instead)
  el.addEventListener('pointerdown', e => {
    if (!arranging() || _pinDrag || e.button) return;
    e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId);
    _pinDrag = { id, px: e.clientX, py: e.clientY, x: _pinAt[id].x, y: _pinAt[id].y, moved: false };
    el.classList.add('held');
  });
  el.addEventListener('pointermove', e => {
    if (!_pinDrag || _pinDrag.id !== id) return;
    const dx = e.clientX - _pinDrag.px, dy = e.clientY - _pinDrag.py;
    if (Math.hypot(dx, dy) > 3) _pinDrag.moved = true;
    if (_pinDrag.moved) hangPin(id, _pinDrag.x + dx, _pinDrag.y + dy);
  });
  const drop = keep => () => {
    if (!_pinDrag || _pinDrag.id !== id) return;
    const { moved } = _pinDrag;
    _pinDrag = null; el.classList.remove('held');
    if (keep && moved) savePin(id); else placePins();
  };
  el.addEventListener('pointerup', drop(true));
  el.addEventListener('pointercancel', drop(false));
  el.addEventListener('lostpointercapture', drop(false));
  el.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (!step || !arranging() || _pinDrag) return;
    e.preventDefault();
    hangPin(id, _pinAt[id].x + step[0], _pinAt[id].y + step[1]); savePin(id);
  });
});
// The feeding card and notepad aren't buttons, so they only become something to focus and drag while moving things.
function renderPins() {
  const on = arranging();
  [[CARD, 'Move the feeding card'], [PAD, 'Move the notepad']].forEach(([el, label]) => {
    el.querySelector('section').inert = on;
    if (on) { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', label); }
    else ['tabindex', 'role', 'aria-label'].forEach(a => el.removeAttribute(a));
  });
  placePins();
}
if (window.ResizeObserver) { const watch = new ResizeObserver(() => placePins()); watch.observe(BOARD); watch.observe(CARD); }
