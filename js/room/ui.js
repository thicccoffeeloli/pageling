/* ══════════════════════════════════════════════
   ROOM UI — everything you can tap in the new room, and the sheets that open.
   The buttons are real (invisible) buttons laid over the drawing, so tapping, keyboard and screen readers all work.
   Depends on: ui.js (render), events.js ($), calendar.js, room/*. main.js runs after this.
══════════════════════════════════════════════ */

/* ── SHEETS ── */
function openSheet(name) { const d = $('sheet-' + name); if (!d.open) d.showModal(); }
function closeSheets() { document.querySelectorAll('dialog[open]').forEach(d => d.close()); }

document.querySelectorAll('dialog.sheet').forEach(d => {
  const x = document.createElement('button');
  x.className = 'sheet-close'; x.textContent = '✕'; x.setAttribute('aria-label', 'Close');
  x.addEventListener('click', () => d.close());
  d.prepend(x);
  d.setAttribute('aria-label', d.querySelector('h2').textContent);
  let downOutside = false;                                   // tap outside to close (but not when a text drag ends there)
  d.addEventListener('pointerdown', e => { downOutside = e.target === d; });
  d.addEventListener('click', e => { if (e.target === d && downOutside) d.close(); });
});
document.querySelectorAll('[data-sheet]').forEach(b => b.addEventListener('click', () => openSheet(b.dataset.sheet)));

// books.js shows its form by adding the class "open"; here that means: open the form's sheet.
new MutationObserver(() => {
  const want = $('add-book-form').classList.contains('open'), d = $('sheet-form');
  if (want && !d.open) d.showModal(); else if (!want && d.open) d.close();
  $('add-book-btn').textContent = '+ Add book';
}).observe($('add-book-form'), { attributes: true, attributeFilter: ['class'] });
$('sheet-form').addEventListener('close', () => { if ($('add-book-form').classList.contains('open')) closeBookForm(); });

// Keep the pop-up message above whichever sheet is open.
new MutationObserver(() => {
  const t = $('toast');
  if (!t.showPopover || !t.classList.contains('show')) return;
  if (t.matches(':popover-open')) t.hidePopover();
  t.showPopover();
}).observe($('toast'), { attributes: true, childList: true, attributeFilter: ['class'] });

/* ── BUTTONS OVER THE DRAWING ── x, y, w, h in art pixels */
const around = (o, pad = 0) => [o.x - pad, o.y - pad, o.w + pad * 2, o.h + pad * 2];
const HOTSPOTS = [
  ['Finished books',     [RL.done.x, RL.done.y - 10, RL.done.w, RL.done.h + 10], () => openSheet('finished')],
  ['Books you are reading', [RL.reading.x, RL.reading.y, RL.reading.w, RL.reading.h], () => openSheet('reading')],
  ['Add a book',         [RL.add.x - 9, RL.add.y - 9, 50, 17], () => openBookForm()],
  ['Hibernation',        [RL.ledge.x, RL.ledge.y - 16, RL.ledge.w, 22], () => openSheet('rest')],
  ['Window',             [RL.win.x - 26, RL.win.y - 24, 52, 50], () => toast(windowMessage())],
  ['Reading log',        [RL.log.x - 2, RL.log.y - 5, RL.log.w + 3, RL.log.h + 7], () => openSheet('log')],
  ['Reading stats',      [RL.stats.x - 2, RL.stats.y - 6, RL.stats.w + 4, RL.stats.h + 8], () => openSheet('stats')],
  ['Deadlines',          around(RL.due, 2), () => openSheet('due')],
  ['Streak',             [RL.flame.x - 3, RL.flame.y - 2, 18, 19], () => toast(streakMessage())],
  ['Mood and daily goal', [RL.gauge.x - 18, RL.gauge.y - 19, 36, 22], () => openSheet('mood')],
  ['Talk to Pageling',   [64, 105, 54, 63], () => { if (isCelebrating()) stopCelebration(); else wormSpeech(isHibernating() ? 'asleep' : S.mood); }],
];
HOTSPOTS.forEach(([label, [x, y, w, h], act]) => {
  const b = document.createElement('button');
  b.className = 'hotspot'; b.title = label; b.setAttribute('aria-label', label);
  Object.assign(b.style, { left: x / PW * 100 + '%', top: y / PH * 100 + '%', width: w / PW * 100 + '%', height: h / PH * 100 + '%' });
  b.addEventListener('click', act);
  $('stage').appendChild(b);
});

function windowMessage() {
  const h = new Date().getHours(), phase = moonPhase();
  return h >= 6 && h < 19 ? 'A lovely day to read by the window' : `${moonPhaseName(phase)}, ${Math.round(moonLit(phase) * 100)}% lit`;
}
function streakMessage() {
  if (S.lastFedDate === today()) return `${S.streak} day streak. She's fed for today!`;
  return isHibernating() ? `${S.streak} day streak, safe while she sleeps` : `${S.streak} day streak. Feed her today to keep it going`;
}

/* ── WHAT SHE SAYS ── (main.js expects _speechBubble + drawSpeechBubble; here the bubble is a page element) */
let _speechBubble = null, _speechTimer;
function drawSpeechBubble() {}
function wormSpeech(mood) {
  const lines = mood === 'asleep' ? ['Zzz... just five more pages...', 'Zzz... chapter ten...'] : WORM_SPEECH[mood] || WORM_SPEECH.happy;
  $('speech').textContent = lines[Math.floor(Math.random() * lines.length)];
  $('speech').classList.add('show');
  clearTimeout(_speechTimer);
  _speechTimer = setTimeout(() => $('speech').classList.remove('show'), SPEECH_MS);
}
$('speech').style.bottom = (1 - 104 / PH) * 100 + '%';
Object.assign($('cover-title').style, {
  left: 58.8 / PW * 100 + '%', top: 147.5 / PH * 100 + '%', width: 15.6 / PW * 100 + '%', height: 15 / PH * 100 + '%',   // the front cover
});

/* ── FEEDING CARD + LISTS ── */
$('log-pages').addEventListener('keydown', e => { if (e.key === 'Enter') { logReading(); e.target.blur(); } });
$('cal-prev').addEventListener('click', () => calShiftMonth(-1));
$('cal-next').addEventListener('click', () => calShiftMonth(1));
$('reading-list').addEventListener('click', e => {           // tap a book (not its buttons) = she reads that one
  const item = e.target.closest('.book-item');
  if (!item || e.target.closest('button')) return;
  S.activeBookId = item.querySelector('[data-id]').dataset.id;
  save(); render(); closeSheets();
});
document.addEventListener('click', e => {                    // removing a book can't be undone, and thumbs slip
  const btn = e.target.closest('[data-action="remove"], [data-action="remove-chest"]');
  if (!btn) return;
  const book = [...S.books, ...S.chest].find(b => b.id === btn.dataset.id);
  if (book && !confirm(`Remove "${book.title}"? This can't be undone.`)) { e.stopPropagation(); e.preventDefault(); }
}, true);
const _startCelebration = startCelebration;                  // let her party be seen
startCelebration = title => { closeSheets(); _startCelebration(title); };

/* ── THE CHEST ── books on hold (the logic is in books.js) */
BOOK_ACTIONS.shelve = putInChest;                            // the "Put away" button added to each reading book below
const CHEST_ACTIONS = { unshelve: id => { closeSheets(); takeFromChest(id); }, 'remove-chest': removeFromChest };
$('chest-list').addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (btn) CHEST_ACTIONS[btn.dataset.action](btn.dataset.id);
});
function renderChest() {
  document.querySelectorAll('#reading-list [data-action="finish"]').forEach(done =>
    done.insertAdjacentHTML('afterend', `<button class="btn secondary btn-sm" data-action="shelve" data-id="${done.dataset.id}">Put away</button>`));
  $('chest-list').innerHTML = S.chest.map(b => `<div class="book-item" style="--book-color:${bookColor(b)}">
      <span class="book-swatch"></span>
      <div class="book-meta"><div class="book-title">${esc(b.title)}</div><div class="book-sub">Page ${b.pagesRead || 0} of ${b.totalPages} · put away ${b.heldSince}</div></div>
      <div class="book-actions">
        <button class="btn" data-action="unshelve" data-id="${b.id}">Pick back up</button>
        <button class="btn danger" data-action="remove-chest" data-id="${b.id}" aria-label="Remove">✕</button>
      </div></div>`).join('') || '<div class="empty-shelf">Nothing here yet. Use "Put away" on a book in your Reading shelf.</div>';
}

/* ── BADGES (in the stats sheet) ── earned from your reading; nothing extra is saved */
const TREASURES = [
  ['First bite', 'Log your first pages', st => st.totalPages > 0],
  ['Bookworm', 'Finish a book', st => st.booksDone >= 1],
  ['Warm flame', 'Reach a 3 day streak', () => S.bestStreak >= 3],
  ['Week of words', 'Reach a 7 day streak', () => S.bestStreak >= 7],
  ['Big appetite', 'Read 100 pages in one day', () => Object.values(S.logs.reduce((m, l) => (m[l.date] = (m[l.date] || 0) + l.pages, m), {})).some(n => n >= 100)],
  ['Full shelf', 'Finish 5 books', st => st.booksDone >= 5],
  ['Thousand pages', 'Read 1,000 pages', st => st.totalPages >= 1000],
  ['Steady reader', 'Read on 30 different days', st => st.daysRead >= 30],
];

/* ── LOOKS ── */
$('room-choices').addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (b) setLook('room', b.dataset.room); });
document.querySelectorAll('.paint-row').forEach(row => row.addEventListener('click', e => {
  const b = e.target.closest('[data-value]'); if (b) setLook(row.dataset.look, b.dataset.value);
}));

function renderRoomPanels() {
  const L = look(), T = theme(), active = S.books.find(b => b.id === $('log-book-select').value && !b.done);
  $('book-progress').innerHTML = active
    ? `<span>Page ${active.pagesRead || 0} of ${active.totalPages}</span><span class="bar"><i style="width:${Math.min(100, (active.pagesRead || 0) / active.totalPages * 100)}%"></i></span>`
    : 'Tap the + by the Reading shelf to add a book.';
  $('fed-line').textContent = streakMessage().replace(/^\d+ day streak[.,] /, '').replace(/^./, c => c.toUpperCase());

  const held = S.books.find(b => b.id === S.activeBookId && !b.done);
  $('cover-title').textContent = held ? held.title : '';
  $('cover-title').classList.toggle('hidden', !held || isHibernating() || S.mood === 'withering');

  $('room-choices').innerHTML = Object.entries(ROOM_THEMES).map(([id, r]) =>
    `<button class="choice" data-room="${id}" aria-pressed="${id === L.room}"><span class="swatches">${[r.cap, r.wall, r.curt, r.sofa, r.rug].map(c => `<i style="background:${c}"></i>`).join('')}</span>${r.name}</button>`).join('');
  document.querySelectorAll('.paint-row').forEach(row => {
    const key = row.dataset.look, set = key === 'worm' ? WORM_SKINS : ACCENTS;
    row.innerHTML = Object.entries(set).map(([id, c]) =>
      `<button class="paint" data-value="${id}" aria-label="${id}" aria-pressed="${id === L[key]}" style="background:${c.body || c.light};border-color:${c.dark}"></button>`).join('');
  });
  const st = computeStats(), got = TREASURES.map(t => t[2](st));
  $('treasure-count').textContent = `${got.filter(Boolean).length} of ${TREASURES.length}`;
  $('treasure-list').innerHTML = TREASURES.map(([name, how], i) =>
    `<div class="treasure${got[i] ? ' got' : ''}"><b>${got[i] ? '★' : '☆'} ${name}</b><span>${how}</span></div>`).join('');
  document.querySelector('meta[name=theme-color]').content = T.cap;
  document.documentElement.style.setProperty('--awning', T.cap);
}

// Add the room's own parts to the shared render(), keeping keyboard focus on the choice just pressed.
const _baseRender = render;
render = function () {
  const f = document.activeElement, keep = f && f.closest('.paint-row, #room-choices');
  const sel = keep && (f.dataset.room ? `[data-room="${f.dataset.room}"]` : `[data-value="${f.dataset.value}"]`);
  _roomVersion++;
  _baseRender();
  renderDeadlines();
  renderChest();
  renderRoomPanels();
  drawRoomIcons();
  if (sel) keep.querySelector(sel)?.focus();
};

/* ── SIZE ── */
function fitRoom() {
  const width = Math.min(document.documentElement.clientWidth, 640, Math.max(320, (innerHeight - 250) * PW / PH));
  document.documentElement.style.setProperty('--room-w', width + 'px');
}
let _fitWidth = 0;
addEventListener('resize', () => {                           // ignore height-only changes on phones (the keyboard opening)
  if (matchMedia('(pointer: coarse)').matches && innerWidth === _fitWidth) return;
  _fitWidth = innerWidth; fitRoom();
});
_fitWidth = innerWidth; fitRoom();

// The signs in the room are written in the handwriting font, so repaint once it has loaded.
document.fonts?.load('60px "Patrick Hand"').then(() => { _stickers.clear(); _roomVersion++; });

// The floorboards carry on below the scene.
(function () {
  const cv = document.createElement('canvas'), keep = _g;
  cv.width = 900; cv.height = 140; drawOn(cv.getContext('2d'), 0.5); seed(77);
  for (let i = 0; i < 4; i++) floorRow(i * 70, i);
  _g = keep;
  document.documentElement.style.setProperty('--boards', `url(${cv.toDataURL()})`);
})();
