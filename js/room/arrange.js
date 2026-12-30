/* ══════════════════════════════════════════════
   ARRANGE — "Move furniture" (in the Paint sheet): drag things around the room, or use the arrow keys.
   Depends on: room/furniture, room/ui (render, closeSheets). What moved is saved with setLook('spots', ...).
══════════════════════════════════════════════ */

let _arrangeUndo = [];
const _handles = {};
const rememberPlaces = () => _arrangeUndo.push({ spots: look().spots || {}, notes: look().notes || '' });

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
    from = null; _drag = null; h.classList.remove('held');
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
  if (on) { scrollTo(0, 0); $('arrange-done').focus({ preventScroll: true }); }
}
$('arrange-start').addEventListener('click', () => setArranging(true));
$('arrange-done').addEventListener('click', () => setArranging(false));
$('arrange-undo').addEventListener('click', () => { const last = _arrangeUndo.pop(); if (last) { S.look = { ...look(), ...last }; save(); render(); } });
$('arrange-reset').addEventListener('click', () => { rememberPlaces(); S.look = { ...look(), notes: '' }; setLook('spots', Object.fromEntries(Object.entries(look().spots || {}).filter(([id]) => FURNITURE[id] && !inRoom(id) && !bothRooms()))); });      // only what's on screen

/* ── THE PINNED NOTES ── while moving things: drag one onto another and they swap (or use the arrow keys).
   The order is saved as look.notes, e.g. "rooms chest paint sync". */
const NOTES = $('board-notes'), NOTE_ORDER = [...NOTES.children].map(b => b.dataset.sheet);
let _noteDrag = null;
function noteOrder() {
  const saved = String(look().notes || '').split(' ').filter((id, i, all) => NOTE_ORDER.includes(id) && all.indexOf(id) === i);
  return [...saved, ...NOTE_ORDER.filter(id => !saved.includes(id))];
}
function renderNotes() {
  const now = [...NOTES.children].map(b => b.dataset.sheet).join(' ');
  if (_noteDrag || now === noteOrder().join(' ')) return;
  const focused = NOTES.contains(document.activeElement) && document.activeElement;
  noteOrder().forEach(id => NOTES.appendChild(NOTES.querySelector(`[data-sheet=${id}]`)));
  if (focused) focused.focus({ preventScroll: true });
}
function swapNotes(a, b) {
  const order = noteOrder(), i = order.indexOf(a), j = order.indexOf(b);
  if (i < 0 || j < 0 || i === j) return;
  [order[i], order[j]] = [order[j], order[i]];
  rememberPlaces(); setLook('notes', order.join(' '));
}
NOTES.addEventListener('click', e => { if (arranging()) { e.stopPropagation(); e.preventDefault(); } }, true);      // moving, not opening
NOTES.addEventListener('dragstart', e => e.preventDefault());                      // (the browser would drag the picture instead)
NOTES.querySelectorAll('button').forEach(b => {
  const noteAt = e => [...NOTES.children].find(n => { const r = n.getBoundingClientRect(); return n !== b && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
  const mark = on => [...NOTES.children].forEach(n => n.classList.toggle('drop-here', n === on));
  b.addEventListener('pointerdown', e => {
    if (!arranging() || _noteDrag || e.button) return;
    e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId);
    _noteDrag = { b, x: e.clientX, y: e.clientY, zoom: b.getBoundingClientRect().width / b.offsetWidth || 1 };
    b.classList.add('held');
  });
  b.addEventListener('pointermove', e => {
    if (!_noteDrag || _noteDrag.b !== b) return;
    b.style.translate = `${(e.clientX - _noteDrag.x) / _noteDrag.zoom}px ${(e.clientY - _noteDrag.y) / _noteDrag.zoom}px`;
    mark(noteAt(e));
  });
  const drop = keep => e => {
    if (!_noteDrag || _noteDrag.b !== b) return;
    const on = keep && noteAt(e);
    _noteDrag = null; b.classList.remove('held'); b.style.translate = ''; mark(null);
    if (on) swapNotes(b.dataset.sheet, on.dataset.sheet); else renderNotes();
  };
  b.addEventListener('pointerup', drop(true));
  b.addEventListener('pointercancel', drop(false));
  b.addEventListener('lostpointercapture', drop(false));
  b.addEventListener('keydown', e => {
    const row = getComputedStyle(NOTES).gridTemplateColumns.split(' ').length, step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -row, ArrowDown: row }[e.key];
    if (!step || !arranging() || _noteDrag) return;
    e.preventDefault();
    swapNotes(b.dataset.sheet, noteOrder()[noteOrder().indexOf(b.dataset.sheet) + step]);
  });
});
