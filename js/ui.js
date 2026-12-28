/* ══════════════════════════════════════════════
   RENDER UI — turns state S into DOM (panels, lists, stats) and redraws the scene
   Depends on: state, quota, stats, books (paceWarning, effectiveDailyGoal, feedTargetToday),
               pixel/scene (renderScene)
══════════════════════════════════════════════ */

function render() {
  renderMood();
  renderBookSelect();
  renderBookLists();
  renderTally();
  // renderDeadlines();   // Deadlines panel (js/calendar.js) is disabled for now — see README
  renderLogs();
  renderStats();
  renderLogMode();
  renderPaceWarn();
  renderScene();
  document.getElementById('leisure-quota').value = S.leisureQuota;
  const hb = document.getElementById('hibernate-btn');
  hb.textContent = S.hibernating ? '☀️ Wake up' : '💤 Hibernate';
  hb.classList.toggle('secondary', !S.hibernating);
}

// The "Pages read" / "Up to page" toggle: which button looks selected, the input's label/placeholder,
// and — in "Up to page" mode — a reminder of which page the selected book is currently at.
function renderLogMode() {
  const isPage = S.logMode === 'page';
  document.getElementById('log-mode-delta').classList.toggle('selected', !isPage);
  document.getElementById('log-mode-page').classList.toggle('selected', isPage);

  const input = document.getElementById('log-pages');
  document.getElementById('log-pages-label').textContent = isPage ? 'Up to' : 'Pages';
  input.placeholder = isPage ? 'e.g. 245' : 'e.g. 15';

  const hint = document.getElementById('log-hint');
  const book = S.books.find(b => b.id === document.getElementById('log-book-select').value);
  hint.textContent = (isPage && book) ? `You're on page ${book.pagesRead || 0} of ${book.totalPages}` : '';
  hint.classList.toggle('hidden', !hint.textContent);
}

function renderMood() {
  const el = document.getElementById('mood-label');
  if (isHibernating()) {
    el.textContent = 'hibernating 💤';          // S.mood is frozen, not reset: she wakes as hungry as she fell asleep
    el.className = 'status-mood mood-happy';
  } else {
    el.textContent = MOOD_LABELS[S.mood] || S.mood;
    el.className = 'status-mood mood-' + S.mood;
  }
  document.getElementById('streak-count').textContent = S.streak;
}

function renderBookSelect() {
  const sel = document.getElementById('log-book-select');
  const prev = sel.value;
  sel.innerHTML = '';
  const active = S.books.filter(b => !b.done);
  if (!active.length) { sel.innerHTML = '<option value="">— add a book first —</option>'; return; }
  active.forEach(b => {
    const o = document.createElement('option');
    o.value = b.id; o.textContent = b.title; sel.appendChild(o);
  });
  if (S.activeBookId && active.find(b => b.id === S.activeBookId)) sel.value = S.activeBookId;
  else if (prev && active.find(b => b.id === prev)) sel.value = prev;
}

function renderBookLists() {
  const readingEl  = document.getElementById('reading-list');
  const finishedEl = document.getElementById('finished-list');
  readingEl.innerHTML = ''; finishedEl.innerHTML = '';

  const reading  = S.books.filter(b => !b.done);
  const finished = S.books.filter(b =>  b.done);

  if (!reading.length)  readingEl.innerHTML  = '<div class="empty-shelf">No books yet</div>';
  if (!finished.length) finishedEl.innerHTML = '<div class="empty-shelf">None yet — keep going!</div>';

  reading.forEach(book => {
    const pct = Math.min(100, Math.round((book.pagesRead||0)/book.totalPages*100));
    const isActive = S.activeBookId === book.id;
    const badge = book.type==='urgent' ? 'badge-urgent' : 'badge-leisure';
    const badgeTxt = book.type==='urgent' ? '⚡ urgent' : 'leisure';
    let sub = `${book.pagesRead||0} / ${book.totalPages} pp`;
    if (book.type==='urgent' && book.dailyGoal) {
      const eff = effectiveDailyGoal(book);
      sub += eff > book.dailyGoal ? ` · ${eff}/day (bumped)` : ` · ${book.dailyGoal}/day`;
    }
    const div = document.createElement('div');
    div.className = 'book-item' + (isActive ? ' active-book' : '');
    div.style.setProperty('--book-color', bookColor(book));
    div.innerHTML = `
      <span class="book-swatch"></span>
      <div class="book-meta">
        <div class="book-title">${esc(book.title)}</div>
        <div class="book-sub">${sub}</div>
        <div class="progress-bar-wrap"><div class="progress-bar-fill ${book.type==='urgent'?'urgent':''}"></div></div>
      </div>
      <div class="book-actions">
        <span class="book-badge ${badge}">${badgeTxt}</span>
        <button class="btn secondary btn-sm" data-action="edit" data-id="${book.id}" title="Edit this book">✎</button>
        <button class="btn secondary btn-sm" data-action="finish" data-id="${book.id}">Done!</button>
        <button class="btn danger" data-action="remove" data-id="${book.id}">✕</button>
      </div>`;
    div.querySelector('.progress-bar-fill').style.width = pct + '%';
    readingEl.appendChild(div);
  });

  finished.forEach(book => {
    const div = document.createElement('div');
    div.className = 'book-item';
    div.style.setProperty('--book-color', bookColor(book));
    div.innerHTML = `
      <span class="book-swatch"></span>
      <div class="book-meta">
        <div class="book-title">${esc(book.title)}</div>
        <div class="book-sub">${book.totalPages} pp · finished ${book.finishedDate||''}</div>
      </div>
      <div class="book-actions">
        <span class="book-badge badge-done">✓ done</span>
        <button class="btn secondary btn-sm" data-action="edit" data-id="${book.id}" title="Edit this book">✎</button>
        <button class="btn danger" data-action="remove" data-id="${book.id}">✕</button>
      </div>`;
    finishedEl.appendChild(div);
  });
}

function renderTally() {
  const el = document.getElementById('tally-display');
  const rows = [];
  S.books.filter(b => !b.done && b.type==='urgent').forEach(b => {
    const done = todayPagesForBook(b.id);
    const goal = feedTargetToday(b);              // fixed for the whole day — see books.js
    const met = done >= goal;
    rows.push(`<div class="tally-row${met?' met':''}"><span class="tally-label">${met?'✓':'·'} ${esc(b.title.slice(0,22))}</span><span class="tally-val">${done}/${goal} pp</span></div>`);
  });
  const hasLeisure = S.books.some(b => !b.done && b.type==='leisure');
  if (hasLeisure && S.leisureQuota > 0) {
    const done = todayLeisurePages();
    const met = done >= S.leisureQuota;
    rows.push(`<div class="tally-row${met?' met':''}"><span class="tally-label">${met?'✓':'·'} Leisure</span><span class="tally-val">${done}/${S.leisureQuota} pp</span></div>`);
  }
  el.innerHTML = rows.join('');
}

function renderPaceWarn() {
  const el = document.getElementById('pace-warn');
  const id = document.getElementById('log-book-select').value;
  const book = S.books.find(b => b.id === id);
  const w = book ? paceWarning(book) : null;
  el.textContent = w || '';
  el.classList.toggle('hidden', !w);
}

function renderLogs() {
  const el = document.getElementById('log-history');
  const recent = [...S.logs].reverse().slice(0,60);
  if (!recent.length) { el.innerHTML = '<div class="empty-log">No pages logged yet.</div>'; return; }
  el.innerHTML = recent.map(l => {
    const right = l.id === editingLogId
      ? `<span class="log-right"><input type="number" class="log-edit-input" id="log-edit-input" min="1" value="${l.pages}"> pp
           <button class="log-btn" data-action="save-log" data-id="${l.id}" title="Save">✓</button>
           <button class="log-btn" data-action="cancel-log" data-id="${l.id}" title="Cancel">↩</button></span>`
      : `<span class="log-right">${l.pages} pp
           <button class="log-btn" data-action="edit-log" data-id="${l.id}" title="Fix the page count">✎</button>
           <button class="log-btn danger" data-action="delete-log" data-id="${l.id}" title="Delete this entry">✕</button></span>`;
    return `<div class="log-entry"><span>${l.date} — ${esc(l.bookTitle)}</span>${right}</div>`;
  }).join('');
  if (editingLogId) {
    const input = document.getElementById('log-edit-input');
    if (input) { input.focus(); input.select(); }
  }
}
function renderStats() {
  const st = computeStats();
  document.getElementById('stat-total-pages').textContent = st.totalPages.toLocaleString();
  document.getElementById('stat-books-done').textContent  = st.booksDone;
  document.getElementById('stat-best-streak').textContent = S.bestStreak || 0;
  document.getElementById('stat-days-read').textContent   = st.daysRead;
  document.getElementById('stat-avg-day').textContent     = st.avgDay;
  document.getElementById('stat-this-month').textContent  = st.thisMonthP;
}

function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

/* ── BOOK INFO ── shown when hovering over a book in the drawing (both pages). where: done | reading | active */
function bookTipHtml(book, where) {
  const lastLog = [...S.logs].reverse().find(l => l.bookId === book.id);
  const pct = Math.min(100, Math.round((book.pagesRead || 0) / book.totalPages * 100));
  const kind = book.type === 'urgent' ? '⚡ Urgent' : 'Leisure';
  const badge = where === 'done' ? '✓ Finished' : where === 'active' ? '📖 Reading now · ' + kind : kind;
  const eff = book.type === 'urgent' ? effectiveDailyGoal(book) : 0;
  const goal = where !== 'done' && book.type === 'urgent' && book.dailyGoal
    ? `<div class="book-tip-goal">Goal: ${eff} pp/day${eff > book.dailyGoal ? ` (bumped from ${book.dailyGoal})` : ''}${book.deadline ? ' · due ' + book.deadline : ''}</div>` : '';
  return `<div class="book-tip-title">${esc(book.title)}</div>
    <div>${badge}</div><div>${book.pagesRead || 0} / ${book.totalPages} pp (${pct}%)</div>
    <div class="book-tip-bar"><div class="book-tip-fill" style="width:${pct}%"></div></div>
    <div class="book-tip-last">Last read: ${lastLog ? lastLog.date : '—'}</div>
    ${goal}`;
}
