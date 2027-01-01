/* ══════════════════════════════════════════════
   ROOM UI — everything you can tap in the new room, and the sheets that open.
   The buttons are real (invisible) buttons laid over the drawing, so tapping, keyboard and screen readers all work.
   Depends on: ui.js (render), events.js ($), calendar.js, room/*. main.js runs after this.
══════════════════════════════════════════════ */

/* ── SHEETS ── */
function openSheet(name) { if (name === 'rest') $('rest-more').open = false; const d = $('sheet-' + name); if (!d.open) d.showModal(); }
function closeSheets() { document.querySelectorAll('dialog.sheet[open]').forEach(d => d.close()); }

document.querySelectorAll('dialog.sheet').forEach(d => {
  const x = document.createElement('button');
  x.className = 'sheet-close'; x.innerHTML = ICON.cross; x.setAttribute('aria-label', 'Close');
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

/* ── BUTTONS OVER THE DRAWING ── x, y, w, h in art pixels, then the furniture it belongs to */
const around = (o, pad = 0) => [o.x - pad, o.y - pad, o.w + pad * 2, o.h + pad * 2];
const HOTSPOTS = [                       // back to front, like the drawing, so the thing in front gets the tap
  ['Window',             [RL.win.x - 26, RL.win.y - 24, 52, 50], () => toast(windowMessage()), 'window'],
  ['Finished books',     [RL.done.x, RL.done.y - 10, RL.done.w, RL.done.h + 10], () => openSheet('finished'), 'done'],
  ['Books you are reading', [RL.reading.x, RL.reading.y - 9, RL.reading.w, RL.reading.h + 9], () => openSheet('reading'), 'reading'],
  ['Add a book',         around(RL.add, 2), () => openBookForm(), 'add'],
  ['Hibernation',        [RL.ledge.x, RL.ledge.y - 12, RL.ledge.w, 19], () => openSheet('rest'), 'ledge'],
  ['Reading log',        around(RL.log, 0.5), () => openSheet('log'), 'log'],
  ['Reading stats',      around(RL.stats, 0.5), () => openSheet('stats'), 'stats'],
  ['Deadlines',          around(RL.due, 1), () => openSheet('due'), 'due'],
  ['Streak',             around(RL.flame, 1), () => toast(streakMessage()), 'flame'],
  ['Mood and daily goal', [RL.gauge.x - 18, RL.gauge.y - 19, 36, 22], () => openSheet('mood'), 'gauge'],
  ['Talk to Pageling',   [63, 96, 57, 86], () => { if (isCelebrating()) stopCelebration(); else openWormSheet(); }, 'sofa'],
];
const placeOver = (el, [x, y, w, h]) => Object.assign(el.style, { left: x / PW * 100 + '%', top: y / PH * 100 + '%', width: w / PW * 100 + '%', height: h / PH * 100 + '%' });
const _spotButtons = HOTSPOTS.map(([label, area, act, id]) => {
  const b = document.createElement('button');
  b.className = 'hotspot living-only'; b.title = label; b.setAttribute('aria-label', label);
  b.addEventListener('click', act);
  $('stage').insertBefore(b, $('handles'));
  return { b, area, id };
});

// Everything laid over the drawing follows the furniture.
const COVER = [58.8, 148.5, 14.4, 14];                        // the front cover of her book
// Long titles get smaller letters, so they stay on the cover.
function fitCoverTitle() {
  const el = $('cover-title');
  for (let fit = 1; fit > 0.45; fit -= 0.08) {
    el.style.setProperty('--fit', fit);
    if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) break;
  }
}
function placeOverlays() {
  _spotButtons.forEach(({ b, area: [x, y, w, h], id }) => { const [dx, dy] = shiftOf(id); placeOver(b, [x + dx, y + dy, w, h]); });
  if (typeof _handles !== 'undefined') Object.entries(_handles).forEach(([id, el]) => {
    const [x, y, w, h] = areaOf(id), px = Math.max(0, 14 - w) / 2, py = Math.max(0, 14 - h) / 2;     // small things get a finger-sized handle
    const box = $(bothRooms() && roomOf(id) === 'gallery' ? 'gallery-handles' : 'handles');
    if (el.parentElement !== box) box.appendChild(el);
    el.hidden = bothRooms() ? !roomOf(id) : !inRoom(id);
    placeOver(el, [x - px, y - py, w + px * 2, h + py * 2]);
  });
  const [dx, dy] = shiftOf('sofa'), [x, y, w, h] = COVER;
  placeOver($('cover-title'), [x + dx, y + dy, w, h]);
  $('speech').style.left = Math.min(67, Math.max(33, 42 + dx / PW * 100)) + '%';
  $('speech').style.bottom = (1 - (95 + dy) / PH) * 100 + '%';
  // something standing in front of the book hides its title
  const inFront = ['table', 'bed', 'bowl', 'bottle', ...Object.keys(FURNITURE).filter(id => FURNITURE[id].loose)].some(id => {
    const [ax, ay, aw, ah] = areaOf(id);
    return ay + ah > 181 + dy && ax < x + dx + w && ax + aw > x + dx && ay < y + dy + h && ay + ah > y + dy;
  });
  $('cover-title').classList.toggle('behind', inFront);
  fitCoverTitle();
}

/* ── HOVER INFO ── mouse only: on a phone, tapping a shelf lists the same details */
const HELD_BOOK = [47, 137, 28, 28], DROPPED_BOOK = [51, 169, 28, 26];
const bookTip = document.createElement('div');
bookTip.className = 'book-tip';
document.body.appendChild(bookTip);

function bookUnder(e) {
  if (_here !== 'living') return null;
  const r = $('stage').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * PW, y = (e.clientY - r.top) / r.height * PH;
  const inside = ([ax, ay, w, h], id) => { const [dx, dy] = shiftOf(id); return x >= ax + dx && x < ax + dx + w && y >= ay + dy && y < ay + dy + h; };
  const held = S.books.find(b => b.id === S.activeBookId && !b.done);
  if (held && !isHibernating() && inside(S.mood === 'withering' && !isCelebrating() ? DROPPED_BOOK : HELD_BOOK, 'sofa')) return { book: held, where: 'active' };
  const spot = _spotButtons.find(s => s.b === e.target), shelf = spot && _shelfBooks[spot.id];      // only the shelf that's in front
  const hit = shelf && shelf.find(s => inside(s.area, spot.id));
  return hit ? { book: hit.book, where: spot.id } : null;
}
function hideBookTip() { bookTip.classList.remove('show'); _spotButtons.forEach(s => { s.b.title = s.b.getAttribute('aria-label'); }); }
$('stage').addEventListener('pointermove', e => {
  const hit = e.pointerType === 'mouse' && !arranging() ? bookUnder(e) : null;
  if (!hit) { hideBookTip(); return; }
  if (e.target.title) e.target.title = '';                   // so the browser's own label doesn't pop up on top
  bookTip.innerHTML = bookTipHtml(hit.book, hit.where);
  bookTip.classList.add('show');
  bookTip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - bookTip.offsetWidth - 8)) + 'px';
  bookTip.style.top = Math.max(8, Math.min(e.clientY - 10, innerHeight - bookTip.offsetHeight - 8)) + 'px';
});
['pointerleave', 'pointerdown'].forEach(n => $('stage').addEventListener(n, hideBookTip));

function windowMessage() {
  const h = skyHour(), phase = moonPhase();
  return h >= 6 && h < 19 ? 'A lovely day to read by the window' : `${moonPhaseName(phase)}, ${Math.round(moonLit(phase) * 100)}% lit`;
}
function streakMessage() {
  if (S.lastFedDate === today()) return `${S.streak} day streak. ${startCase(pronouns().theyre)} fed for today!`;
  if (isNewHere()) return `${S.streak} day streak. Add a book to start one`;
  const { they, them, does } = pronouns();
  return isHibernating() ? `${S.streak} day streak, safe while ${they} ${does('sleep')}` : `${S.streak} day streak. Feed ${them} today to keep it going`;
}

/* ── WHAT SHE SAYS ── */
let _speechTimer;
function wormSpeech(mood) {
  const lines = WORM_SPEECH[mood] || WORM_SPEECH.happy;
  $('speech').textContent = lines[Math.floor(Math.random() * lines.length)];
  $('speech').classList.add('show');
  clearTimeout(_speechTimer);
  _speechTimer = setTimeout(() => $('speech').classList.remove('show'), SPEECH_MS);
}

/* ── NAME AND GENDER ── click the worm */
function openWormSheet() {
  const asleep = looksAsleep();
  if (!asleep) wormSpeech(S.mood);
  $('worm-line').textContent = asleep ? 'Zzz... zzz...' : $('speech').textContent;
  $('worm-rest').classList.toggle('hidden', !asleep);
  openSheet('worm');
}
function saveWormName() {
  const name = $('worm-name').value.trim().replace(/\s+/g, ' ').slice(0, 20);
  if ((name || WORM_NAME) === wormName()) return;
  setLook('name', name);
  toast(`Hello, ${wormName()}!`);
}
$('worm-name').addEventListener('change', saveWormName);
$('worm-name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
$('sheet-worm').addEventListener('close', saveWormName);
$('worm-rest').addEventListener('click', () => { closeSheets(); openSheet('rest'); });
function renderWormName() {
  const name = wormName(), talk = _spotButtons.find(s => s.id === 'sofa').b;
  document.querySelectorAll('[data-worm-name]').forEach(el => { el.textContent = name; });
  $('sheet-worm').setAttribute('aria-label', name);
  talk.title = `Talk to ${name}`; talk.setAttribute('aria-label', talk.title);
  if (document.activeElement !== $('worm-name')) $('worm-name').value = name;
  $('gender-choices').innerHTML = Object.entries(GENDERS).map(([id, g]) => `<button class="type-btn${g === pronouns() ? ' selected' : ''}" data-value="${id}" aria-pressed="${g === pronouns()}">${g.button}</button>`).join('');
}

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
startCelebration = title => { goTo('living'); _startCelebration(title); };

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
        <button class="btn danger" data-action="remove-chest" data-id="${b.id}" aria-label="Remove">${ICON.cross}</button>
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
// A picture for the window view. Made small first, because it travels with the save.
$('view-pick').addEventListener('click', () => $('view-file').click());
$('view-clear').addEventListener('click', () => setLook('view', ''));
$('view-file').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  const im = new Image(), url = URL.createObjectURL(file);
  try {
    im.src = url; await im.decode();
    let data = '';
    if (file.size < 110000 && im.naturalWidth <= 800 && /png|webp|jpeg/.test(file.type)) data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(file); });      // small enough as it is
    else for (let w = Math.min(800, im.naturalWidth); w > 150; w = Math.round(w * 0.75)) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.max(1, Math.round(w * im.naturalHeight / im.naturalWidth));
      const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, cv.width, cv.height);
      data = cv.toDataURL('image/webp', 0.9);                                  // (browsers that can't make webp give a png)
      if (data.length < 150000) break;
    }
    if (data.length >= 3e5) throw new Error('too big');
    setLook('view', data); toast('Look outside!');
  } catch (err) { toast("That picture didn't work. Try a PNG or JPG."); }
  URL.revokeObjectURL(url);
});
document.querySelectorAll('[data-look]').forEach(row => row.addEventListener('click', e => {
  const b = e.target.closest('[data-value]'); if (b) setLook(row.dataset.look, b.dataset.value);
}));
function renderRoomPanels() {
  $('view-clear').classList.toggle('hidden', !look().view);
  const L = look(), T = theme(), active = S.books.find(b => b.id === $('log-book-select').value && !b.done);
  $('book-progress').innerHTML = active
    ? `<span>Page ${active.pagesRead || 0} of ${active.totalPages}</span><span class="bar"><i style="width:${Math.min(100, (active.pagesRead || 0) / active.totalPages * 100)}%"></i></span>`
    : 'Tap the + by the Reading shelf to add a book.';
  const { they } = pronouns(), They = startCase(they), idle = isHibernating() && !S.hibernating;          // idle: asleep because there's nothing to read for
  $('rest-line').textContent = isNewHere() ? `There's nothing to read for yet, so ${wormName()} won't get hungry. Add a book to begin.`
    : idle ? `${wormName()} is hibernating because there's nothing to read for right now. ${They}'ll be back as soon as you add a book or set a daily goal.`
    : `Travelling or have a major event?\n${wormName()} can sleep until you're back.\nThis means ${they} won't get hungrier and you won't lose your streak.`;
  $('rest-how').textContent = `If you stay away for ${REAL_BREAK_DAYS}+ days, ${they}'ll wake up happy.\nOtherwise, ${they} will remain the same after a shorter nap.`;
  $('rest-more').classList.toggle('hidden', idle);
  $('hibernate-btn').classList.toggle('hidden', isHibernating() && !S.hibernating);
  $('fed-line').textContent = streakMessage().replace(/^\d+ day streak[.,] /, '').replace(/^./, c => c.toUpperCase());

  const held = S.books.find(b => b.id === S.activeBookId && !b.done);
  $('cover-title').textContent = held ? held.title : '';
  $('cover-title').classList.toggle('dark-ink', !!held && inkOn(bookColor(held)) !== '#fffaf0');
  $('cover-title').classList.toggle('hidden', !held || isHibernating() || S.mood === 'withering');

  $('room-choices').innerHTML = Object.entries(ROOM_THEMES).map(([id, r]) =>
    `<button class="choice" data-value="${id}" aria-pressed="${id === L.room}"><span class="swatches">${[r.cap, r.wall, r.curt, r.sofa, r.rug].map(c => `<i style="--book-color:${c}"></i>`).join('')}</span>${r.name}</button>`).join('');
  $('rug-choices').innerHTML = Object.entries(RUGS).map(([id, name]) => `<button class="type-btn${id === L.rug ? ' selected' : ''}" data-value="${id}" aria-pressed="${id === L.rug}">${name}</button>`).join('');
  $('book-choices').innerHTML = Object.entries(BOOK_PALETTES).map(([id, p]) =>
    `<button class="choice" data-value="${id}" aria-pressed="${id === L.books}"><span class="swatches">${p.colors.map(c => `<i style="--book-color:${c}"></i>`).join('')}</span>${p.name}</button>`).join('');
  renderDecor(); renderWormName();
  document.querySelectorAll('.paint-row').forEach(row => {
    const key = row.dataset.look, set = key === 'worm' ? WORM_SKINS : ACCENTS;
    row.innerHTML = Object.entries(set).map(([id, c]) =>
      `<button class="paint" data-value="${id}" aria-label="${id}" aria-pressed="${id === L[key]}" style="--book-color:${c.body || c.light}"></button>`).join('');
  });
  const st = computeStats(), got = TREASURES.map(t => t[2](st));
  $('treasure-count').textContent = `${got.filter(Boolean).length} of ${TREASURES.length}`;
  $('treasure-list').innerHTML = TREASURES.map(([name, how], i) =>
    `<div class="treasure${got[i] ? ' got' : ''}"><b>${ICON.star} ${name}</b><span>${how}</span></div>`).join('');
  document.querySelector('meta[name=theme-color]').content = T.cap;
  document.documentElement.style.setProperty('--felt', T.felt);
  placePetSpots(); placeOverlays(); renderPins();
}

// Add the room's own parts to the shared render(), keeping keyboard focus on the choice just pressed.
const _baseRender = render;
render = function () {
  const f = document.activeElement, keep = f && f.closest('[data-look], #decor-list');
  const sel = keep && (f.dataset.decor ? `[data-decor="${f.dataset.decor}"]` + (f.dataset.room === undefined ? '' : `[data-room="${f.dataset.room}"]`) : `[data-value="${f.dataset.value}"]`);
  _roomVersion++;
  _baseRender();
  renderDeadlines();
  renderChest();
  renderRoomPanels();
  if (sel) keep.querySelector(sel)?.focus();
};

/* ── SIZE ── */
let _wasBoth = null;
function fitRoom() {
  const page = document.documentElement, H = innerHeight;
  const wide = innerWidth >= 820 && H >= 480 && innerWidth > H * 1.15, W = wide ? innerWidth : page.clientWidth;           // a laptop: room on the left, pinboard on the right
  const both = wide && W >= 1000 && H >= 560;                                      // room for the gallery on the pinboard too
  const width = both ? Math.min(H * PW / PH, W - Math.max(470, W * 0.46)) : wide ? Math.min(H * PW / PH, W - 380) : Math.min(W, 640, Math.max(320, (H - 250) * PW / PH));
  page.classList.toggle('wide', wide);
  page.classList.toggle('both', both);
  page.style.setProperty('--room-w', width + 'px');
  // the card and notes grow with the board, so it doesn't look empty
  page.style.setProperty('--board-zoom', both ? Math.max(1, Math.min(1.7, (W - width) / 540, H / 600)).toFixed(2) : wide ? Math.max(1, Math.min(1.8, (W - width) / 500, H / 440)).toFixed(2) : 1);
  const changed = _wasBoth !== null && both !== _wasBoth;                          // (when the page opens, render() does the rest)
  _wasBoth = both;
  if (changed) goTo(both ? 'living' : _here);
}
let _fitWidth = 0;
addEventListener('resize', () => {                           // ignore height-only changes on phones (the keyboard opening)
  if (matchMedia('(pointer: coarse)').matches && innerWidth === _fitWidth) return;
  _fitWidth = innerWidth; fitRoom();
});
_fitWidth = innerWidth; fitRoom();

// The signs in the room are written in the handwriting font, so repaint once it has loaded.
// Patrick Hand has the few characters ours don't. It's asked for here, not in room.html, so the room never waits for the internet.
const _spareFont = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap' });
_spareFont.onload = () => document.fonts.load('60px "Patrick Hand"').then(repaintEverything);
document.head.append(_spareFont);
if (document.fonts) Promise.allSettled(['60px "Our Hand"', '16px "Our Print"', '700 16px "Our Print"'].map(f => document.fonts.load(f))).then(() => { repaintEverything(); fitCoverTitle(); });

// Felt for the pinboard: lots of tiny fibres, see-through, so the colour comes from the room (--felt).
(function () {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), size = 256;
  cv.width = cv.height = size; seed(77); c.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = _rand() * size, y = _rand() * size, a = _rand() * 7, len = 4 + _rand() * 9, bend = jit(5);
    c.strokeStyle = _rand() < 0.5 ? '#ffffff' : '#3a2416'; c.globalAlpha = 0.04 + _rand() * (_rand() < 0.5 ? 0.12 : 0.05); c.lineWidth = 0.7 + _rand() * 0.8;
    [-size, 0, size].forEach(ox => [-size, 0, size].forEach(oy => {                  // wrap round the edges, so the tiles join up
      if (x + ox < -20 || x + ox > size + 20 || y + oy < -20 || y + oy > size + 20) return;
      c.beginPath(); c.moveTo(x + ox, y + oy); c.quadraticCurveTo(x + ox + Math.cos(a) * len / 2 + bend, y + oy + Math.sin(a) * len / 2 + bend, x + ox + Math.cos(a) * len, y + oy + Math.sin(a) * len); c.stroke();
    }));
  }
  document.documentElement.style.setProperty('--fibres', `url(${cv.toDataURL()})`);
})();
