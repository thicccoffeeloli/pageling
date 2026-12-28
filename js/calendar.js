/* ══════════════════════════════════════════════
   DEADLINES — a month calendar of urgent-book deadlines, plus a list of each one's pace: whether your
   daily goal is realistic for the deadline, and how far behind your original goal you've fallen.

   DISABLED FOR NOW: the user wants a pixel-art calendar drawn on the wall behind the worm instead of
   this HTML panel. This file, its CSS (css/styles.css, "DEADLINES: month calendar + pace list") and the
   panel markup (index.html, commented out) are all kept as-is for that later — this whole file just
   isn't <script>-included right now, so none of it runs. To bring it back: uncomment its <script> tag
   and the panel's HTML in index.html, uncomment the two cal-prev/cal-next listeners in events.js, and
   uncomment the renderDeadlines() call in ui.js's render().

   Depends on: state, books (bookColor, effectiveDailyGoal, daysUntilDeadline, pagesBehindSchedule,
               catchUpPace), ui (esc) — esc() is only called at render time, after every script has
               loaded (same pattern books.js already uses for startCelebration), so it being defined
               below this file doesn't matter.
══════════════════════════════════════════════ */

// The month currently shown in the grid (you can page through months with ‹ ›, independent of "today").
// Starts on the month of the EARLIEST urgent deadline, so a deadline next month doesn't start hidden;
// falls back to the current month when there are no urgent deadlines yet.
let _calView = (() => {
  const withDeadline = S.books.filter(b => !b.done && b.type === 'urgent' && b.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const base = withDeadline.length ? new Date(withDeadline[0].deadline + 'T00:00:00') : new Date();
  return { y: base.getFullYear(), m: base.getMonth() };
})();

const CAL_MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function calShiftMonth(delta) {
  _calView.m += delta;
  if (_calView.m < 0) { _calView.m = 11; _calView.y--; }
  if (_calView.m > 11) { _calView.m = 0; _calView.y++; }
  renderDeadlines();
}

// 'YYYY-MM-DD' for (year, month 0-based, day) — matches the format <input type="date"> and today() use.
function calDateStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function renderDeadlines() {
  renderCalendarGrid();
  renderDeadlineList();
}

function renderCalendarGrid() {
  const { y, m } = _calView;
  document.getElementById('cal-month-label').textContent = `${CAL_MONTH_NAMES[m]} ${y}`;

  const urgentBooks = S.books.filter(b => !b.done && b.type === 'urgent' && b.deadline);
  const byDate = {};                                                    // 'YYYY-MM-DD' -> [book, ...]
  urgentBooks.forEach(b => (byDate[b.deadline] ??= []).push(b));

  const firstWeekday = new Date(y, m, 1).getDay();                      // 0 = Sunday
  const daysInMonth  = new Date(y, m + 1, 0).getDate();
  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  for (let i = 0; i < firstWeekday; i++) {                              // pad up to the 1st
    const pad = document.createElement('div');
    pad.className = 'cal-day cal-day-pad';
    grid.appendChild(pad);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = calDateStr(y, m, d);
    const due = byDate[dateStr] || [];
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    if (dateStr === today()) cell.classList.add('is-today');
    if (due.length) {
      cell.classList.add('has-deadline');
      if (dateStr < today()) cell.classList.add('overdue');
      cell.title = due.map(b => b.title).join(', ');                    // native tooltip — good enough here
    }
    cell.innerHTML = `<span class="cal-day-num">${d}</span>` + (due.length ? '<span class="cal-dot"></span>' : '');
    grid.appendChild(cell);
  }
}

function renderDeadlineList() {
  const el = document.getElementById('deadline-list');
  el.innerHTML = '';
  const urgentBooks = S.books.filter(b => !b.done && b.type === 'urgent' && b.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  if (!urgentBooks.length) {
    el.innerHTML = '<div class="empty-shelf">No urgent deadlines — add one from the Bookshelf</div>';
    return;
  }

  urgentBooks.forEach(b => {
    const daysLeft = daysUntilDeadline(b);
    const due = daysLeft < 0 ? `overdue by ${-daysLeft} day${daysLeft === -1 ? '' : 's'}`
              : daysLeft === 0 ? 'due today'
              : daysLeft === 1 ? 'due tomorrow'
              : `due in ${daysLeft} days`;
    const remaining = Math.max(0, b.totalPages - (b.pagesRead || 0));
    const eff = effectiveDailyGoal(b);
    const bumped = eff > (b.dailyGoal || 0);
    const behind = pagesBehindSchedule(b);

    // Two independent signals: is the CURRENT goal realistic for the deadline (item 3), and how far
    // behind the ORIGINAL goal's day-by-day pace you've fallen since you started (item 2).
    const paceLine = bumped
      ? `<div class="dl-warn">⚠ ${b.dailyGoal} pp/day won't make it — need ${eff} pp/day</div>`
      : `<div class="dl-ok">✓ ${b.dailyGoal} pp/day is enough to make it</div>`;
    const behindLine = behind > 0
      ? `<div class="dl-warn">${behind} pp behind your original ${b.dailyGoal} pp/day pace — read ${catchUpPace(b)} pp/day to catch up</div>`
      : '';

    const div = document.createElement('div');
    div.className = 'deadline-item';
    div.style.setProperty('--book-color', bookColor(b));
    div.innerHTML = `
      <span class="book-swatch"></span>
      <div class="dl-body">
        <div class="dl-title">${esc(b.title)}</div>
        <div class="dl-sub">${remaining} pp left · ${due}</div>
        ${paceLine}
        ${behindLine}
      </div>`;
    el.appendChild(div);
  });
}
