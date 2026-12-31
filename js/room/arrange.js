/* ══════════════════════════════════════════════
   ARRANGE — "Move things" (in the Paint sheet): drag things around the room, or use the arrow keys.
   Depends on: room/furniture, room/ui (render, closeSheets). What moved is saved with setLook('spots', ...).
   The notes on the pinboard are in room/pins.js.
══════════════════════════════════════════════ */

let _arrangeUndo = [];
const _handles = {};
const rememberPlaces = () => _arrangeUndo.push({ spots: look().spots || {}, pins: look().pins || {} });

function moveFurniture(id, at) {
  const spots = { ...(look().spots || {}) }, [dx, dy] = keepInRoom(id, at), was = shiftOf(id), { on } = FURNITURE[id];
  rememberPlaces();
  ridersOf(id).forEach(k => { const s = savedShift(k); spots[k] = keepInRoom(k, [s[0] + dx - was[0], s[1] + dy - was[1]]); });
  if (dx || dy || on || FURNITURE[id].home) spots[id] = [dx, dy]; else delete spots[id];
  setLook('spots', spots);
}

// Rug and window at the back, then big things before small ones, so everything can always be grabbed.
const grabOrder = ([id, { area }]) => ({ rug: 2e6, window: 1e6 }[id] || area[2] * area[3]);
Object.entries(FURNITURE).sort((a, b) => grabOrder(b) - grabOrder(a)).forEach(([id, f]) => {
  const h = document.createElement('button');
  h.className = 'handle'; h.setAttribute('aria-label', `Move the ${f.name}`);
  let from = null;
  h.addEventListener('pointerdown', e => {
    if (_drag || e.button) return;
    e.preventDefault(); h.focus({ preventScroll: true }); h.setPointerCapture(e.pointerId);
    from = { x: e.clientX, y: e.clientY, at: shiftOf(id), moved: false };
    _drag = { id, at: from.at, from: from.at, riders: ridersOf(id) }; h.classList.add('held');
  });
  h.addEventListener('pointermove', e => {
    if (!from) return;
    const scale = PW / h.parentElement.clientWidth, dx = (e.clientX - from.x) * scale, dy = (e.clientY - from.y) * scale;
    if (Math.hypot(dx, dy) > 1) from.moved = true;
    if (from.moved) { _drag.at = keepInRoom(id, [from.at[0] + dx, from.at[1] + dy]); placeOverlays(); }
  });
  const drop = keep => () => {
    if (!from) return;
    const { at } = _drag, moved = from.moved;
    from = null; _drag = null; _stickers.forEach((_, name) => { if (name.startsWith('held-')) _stickers.delete(name); }); h.classList.remove('held');
    if (keep && moved) moveFurniture(id, at); else placeOverlays();
  };
  h.addEventListener('pointerup', drop(true));
  h.addEventListener('pointercancel', drop(false));
  h.addEventListener('lostpointercapture', drop(false));
  h.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
    if (!step || _drag) return;
    e.preventDefault();
    const [dx, dy] = shiftOf(id);
    moveFurniture(id, [dx + step[0], dy + step[1]]);
  });
  _handles[id] = h;
  $('handles').appendChild(h);
});

function arranging() { return document.body.classList.contains('arranging'); }
function setArranging(on) {
  closeSheets();
  _arrangeUndo = []; _drag = null;
  document.body.classList.toggle('arranging', on);
  render();
  if (on) { scrollTo(0, 0); $('arrange-done').focus({ preventScroll: true }); toast('Drag anything, in the room or on the pinboard'); }
}
$('arrange-start').addEventListener('click', () => setArranging(true));
$('arrange-done').addEventListener('click', () => setArranging(false));
$('arrange-undo').addEventListener('click', () => { const last = _arrangeUndo.pop(); if (last) { S.look = { ...look(), ...last }; save(); render(); } });
$('arrange-reset').addEventListener('click', () => { rememberPlaces(); S.look = { ...look(), pins: otherPins() }; setLook('spots', Object.fromEntries(Object.entries(look().spots || {}).filter(([id]) => FURNITURE[id] && !inRoom(id) && !bothRooms()))); });      // only what's on screen
