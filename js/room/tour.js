/* ══════════════════════════════════════════════
   TUTORIAL — the worm shows you around. Opens by itself for someone new; later: the ? in the room, or tap the worm > Show me around.
   The words, and what each step points at, are in TOUR (js/config/text.js).
   Depends on: room/ui.js ($, _spotButtons), room/decor.js (goTo), sync/* (isEmptyState, sync)
══════════════════════════════════════════════ */

const TOUR_KEY = 'pageling_tour_seen';
let _tourStep = 0;
const tourWords = w => (typeof w === 'function' ? w() : w).replace('{goal}', S.leisureQuota);

// The box around everything a step points at, in screen pixels.
function tourArea({ at }) {
  const els = at.map(name => /^[.#]/.test(name) ? document.querySelector(name) : _spotButtons.find(s => s.id === name).b);
  els[0].scrollIntoView({ block: 'nearest', behavior: 'instant' });
  const all = els.map(el => el.getBoundingClientRect()), edge = 4;
  const x = Math.max(edge, Math.min(...all.map(r => r.left)) - 5), y = Math.max(edge, Math.min(...all.map(r => r.top)) - 5);
  return { x, y, w: Math.min(innerWidth - edge, Math.max(...all.map(r => r.right)) + 5) - x, h: Math.min(innerHeight - edge, Math.max(...all.map(r => r.bottom)) + 5) - y };
}
function placeTour() {
  if (!$('tour').open) return;
  const { x, y, w, h } = tourArea(TOUR[_tourStep]), note = $('tour-note'), nw = note.offsetWidth, nh = note.offsetHeight, gap = 12;
  Object.assign($('tour-ring').style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  // under it if there's space, else above it, else beside it (a phone on its side), else at the bottom of the screen
  const under = y + h + gap + nh <= innerHeight - gap, above = y - gap - nh >= gap, right = x + w + gap + nw <= innerWidth - gap, left = x - gap - nw >= gap;
  let nx = x + w / 2 - nw / 2, ny = innerHeight - nh - gap;
  if (under) ny = y + h + gap;
  else if (above) ny = y - gap - nh;
  else if (right || left) { nx = right ? x + w + gap : x - gap - nw; ny = y + h / 2 - nh / 2; }
  note.style.left = Math.max(gap, Math.min(nx, innerWidth - nw - gap)) + 'px';
  note.style.top = Math.max(gap, Math.min(ny, innerHeight - nh - gap)) + 'px';
}
function showTourStep(n) {
  _tourStep = n;
  const step = TOUR[n], last = n === TOUR.length - 1;
  $('tour-title').textContent = tourWords(step.title);
  $('tour-text').textContent = tourWords(step.say);
  $('tour-count').textContent = `${n + 1} of ${TOUR.length}`;
  $('tour-back').classList.toggle('hidden', n === 0);
  $('tour-skip').classList.toggle('hidden', last);
  $('tour-next').textContent = !last ? 'Next' : S.books.length ? 'Done' : 'Add a book';
  placeTour();
}
function startTour() {
  goTo('living');                                            // (also closes any open sheet)
  $('speech').classList.remove('show');
  $('tour').showModal();
  showTourStep(0);
  $('tour-next').focus();
}

['help-button', 'worm-tour', 'settings-tour'].forEach(id => $(id).addEventListener('click', startTour));
$('tour-skip').addEventListener('click', () => $('tour').close());
$('tour-back').addEventListener('click', () => showTourStep(_tourStep - 1));
$('tour-next').addEventListener('click', () => {
  if (_tourStep < TOUR.length - 1) { showTourStep(_tourStep + 1); return; }
  $('tour').close();
  if (!S.books.length) openBookForm();
});
$('tour').addEventListener('close', () => { localStorage.setItem(TOUR_KEY, '1'); scrollTo(0, 0); });      // back up to the room (and the ?)
addEventListener('resize', placeTour);
addEventListener('load', () => {                             // someone new: nothing saved here, and not connected to an online save
  if (!localStorage.getItem(TOUR_KEY) && isEmptyState(S) && !sync.user && !document.querySelector('dialog[open]')) startTour();
});
