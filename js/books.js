/* ══════════════════════════════════════════════
   BOOKS — add / edit / finish / remove, leisure quota, deadline pace
   Depends on: state, config/palette, room/looks (look), toast, ui (render), quota (todayPagesForBook), reading (feedIfQuotaMet),
               room/celebration (startCelebration), room/page-flip (queuePageFlips) — these are only
               called at runtime, after every script has loaded (same pattern as startCelebration
               already was — quota.js in turn calls effectiveDailyGoal() from THIS file), so which of
               the two loads first doesn't matter.
══════════════════════════════════════════════ */

// The colours of the palette chosen in the Paint sheet.
function bookPalette() { return (BOOK_PALETTES[look().books] || BOOK_PALETTES.storybook).colors; }

// A new book gets the first colour no unfinished book is using (saved on the book).
function pickBookColor() {
  const used = new Set(S.books.filter(b => !b.done && !b.color).map(b => b.colorIdx)), free = bookPalette().findIndex((_, i) => !used.has(i));
  return free >= 0 ? free : S.books.length % bookPalette().length;
}

// A book's place in the palette. Books saved before colours existed get a steady one from their id (out of the 6 there were then).
function bookColorIdx(book) {
  return book.colorIdx !== undefined ? book.colorIdx % bookPalette().length : [...String(book.id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 6;
}

// The colour of a book everywhere it's drawn (shelf spine, cover in her hands, list swatch): its own, or the palette's.
function bookColor(book) { return book.color || bookPalette()[bookColorIdx(book)]; }

// ── ADD / EDIT FORM ──────────────────────────────────────────────────────────
// One form does both jobs. editingBookId is null when adding, or the id of the book being edited.
let newBookType = 'leisure';
let editingBookId = null;
let newBookColor = 0;          // the colour chosen in the form: a place in the palette, or a colour of its own ('#rrggbb')

function selectType(t) {
  newBookType = t;
  document.getElementById('type-leisure').classList.toggle('selected', t==='leisure');
  document.getElementById('type-urgent').classList.toggle('selected', t==='urgent');
  document.getElementById('urgent-fields').classList.toggle('hidden', t!=='urgent');
}

function renderColorPicker() {
  const el = document.getElementById('color-picker');
  el.innerHTML = '';
  bookPalette().forEach((hex, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'color-swatch' + (i === newBookColor ? ' selected' : '');
    b.dataset.color = i;
    b.setAttribute('aria-label', 'Colour ' + (i + 1));
    b.setAttribute('aria-pressed', i === newBookColor);
    b.style.setProperty('--book-color', hex);
    el.appendChild(b);
  });
  const own = typeof newBookColor === 'string';
  document.getElementById('own-color').classList.toggle('selected', own);
  document.getElementById('own-color').style.setProperty('--book-color', own ? newBookColor : '');
  document.getElementById('own-color-input').value = own ? newBookColor : bookPalette()[newBookColor];     // where the colour chooser starts
}
function pickFormColor(c) { newBookColor = c; renderColorPicker(); }
function colorTheBook(book) {
  if (typeof newBookColor === 'string') { book.color = newBookColor; return; }
  book.colorIdx = newBookColor; delete book.color;
}

// Open the form: empty for a new book, or pre-filled with an existing book's details to edit it.
function openBookForm(bookId = null) {
  const book = bookId ? S.books.find(b => b.id === bookId) : null;
  editingBookId = book ? book.id : null;
  const set = (id, v) => document.getElementById(id).value = v;

  document.getElementById('form-title').textContent = book ? 'Edit book' : 'Add a book';
  document.getElementById('confirm-add-btn').textContent = book ? 'Save' : 'Add';
  set('new-title', book ? book.title : '');
  set('new-author', book && book.author ? book.author : '');
  set('new-pages', book ? book.totalPages : '');
  set('new-read', book ? (book.pagesRead || 0) : '');
  set('new-daily', book && book.dailyGoal ? book.dailyGoal : '');
  set('new-deadline', book && book.deadline ? book.deadline : '');
  // a finished book has read every page, and can be moved back to "reading"
  document.getElementById('read-row').classList.toggle('hidden', !!(book && book.done));
  document.getElementById('reopen-btn').classList.toggle('hidden', !(book && book.done));
  selectType(book && book.type ? book.type : 'leisure');
  newBookColor = book ? book.color || bookColorIdx(book) : pickBookColor();
  renderColorPicker();

  const form = document.getElementById('add-book-form');
  form.classList.add('open');
  document.getElementById('add-book-btn').textContent = 'Cancel';
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function closeBookForm() {
  document.getElementById('add-book-form').classList.remove('open');
  document.getElementById('add-book-btn').textContent = '+ Add book';
  editingBookId = null;
}

function toggleAddBook() {
  if (document.getElementById('add-book-form').classList.contains('open')) closeBookForm();
  else openBookForm();
}

// The form's Add / Save button.
function saveBook() {
  const title = document.getElementById('new-title').value.trim();
  const author = document.getElementById('new-author').value.trim();
  const totalPages = parseInt(document.getElementById('new-pages').value);
  if (!title || !totalPages || totalPages < 1) { toast('Need a title and page count'); return; }

  const readRaw = parseInt(document.getElementById('new-read').value);
  const pagesRead = isNaN(readRaw) ? 0 : readRaw;
  if (pagesRead < 0 || pagesRead > totalPages) { toast("Pages read can't be more than the total"); return; }

  let dailyGoal = null, deadline = null;
  if (newBookType === 'urgent') {
    dailyGoal = parseInt(document.getElementById('new-daily').value);
    if (!dailyGoal) { toast('Urgent books need a daily goal'); return; }
    deadline = document.getElementById('new-deadline').value || null;
  }

  let book = editingBookId ? S.books.find(b => b.id === editingBookId) : null;
  const prevPagesRead = book ? (book.pagesRead || 0) : 0;
  const wasDone = book ? book.done : false;
  const wasUrgent = book ? book.type === 'urgent' : false;
  if (book) {
    book.title = title;
    book.author = author;
    book.totalPages = totalPages;
    book.pagesRead = book.done ? totalPages : pagesRead;
    book.type = newBookType;
    colorTheBook(book);
    S.logs.forEach(l => { if (l.bookId === book.id) l.bookTitle = title; });   // keep the reading log in step
  } else {
    book = { id: uniqueId(), title, author, totalPages, pagesRead, type: newBookType, done: false, colorIdx: pickBookColor() };
    colorTheBook(book);
    S.books.push(book);
    S.activeBookId = book.id;
  }
  if (newBookType === 'urgent') {
    book.dailyGoal = dailyGoal; book.deadline = deadline;
    // startDate is when "are you on pace for your original goal" (pagesBehindSchedule) starts counting
    // from. Set once, the first time the book becomes urgent; later edits (goal, deadline, pages) don't
    // reset it, so slipping schedule stays visible instead of quietly resetting every time you edit.
    if (!wasUrgent || !book.startDate) book.startDate = today();
  } else { delete book.dailyGoal; delete book.deadline; }

  // Any INCREASE in "pages read" counts as reading done today, same as the Feed Pageling button: it's
  // added to the reading log (so it shows up there) and can feed her right away. A decrease is treated
  // as a correction, not "un-reading" pages, so it doesn't touch the log.
  if (!wasDone && !book.done) {
    const delta = book.pagesRead - prevPagesRead;
    if (delta > 0) {
      S.logs.push({ id: uniqueId(), date: today(), bookId: book.id, bookTitle: title, pages: delta, ...(editingBookId ? {} : { catchUp: true }) });
      queuePageFlips(Math.min(6, Math.max(1, Math.ceil(delta / 10))));
      feedIfQuotaMet();
    }
  }

  const wasEditing = editingBookId !== null;
  closeBookForm();
  save(); render();
  toast(wasEditing ? `"${title}" updated ✎` : `"${title}" added 📚`);
}

// Undo an accidental "Done!": moves a finished book back to the reading shelf.
function reopenBook() {
  const book = S.books.find(b => b.id === editingBookId);
  if (!book) return;
  book.done = false;
  delete book.finishedDate;

  // Take back the pages "Done!" logged for you (see finishBook), and the feeding they earned today.
  // Books finished before this was recorded don't have pagesBeforeFinish; they stay at the last page.
  if (book.pagesBeforeFinish !== undefined) {
    const log = S.logs.find(l => l.id === book.finishLogId);
    S.logs = S.logs.filter(l => l !== log);
    book.pagesRead = Math.min(book.totalPages, book.pagesBeforeFinish);
    delete book.pagesBeforeFinish;
    delete book.finishLogId;
    if (log && log.date === today()) unfeedIfQuotaUnmet();
  }
  save(); render();
  openBookForm(book.id);      // stay in the form so you can set how far you actually got
  toast(`"${book.title}" is back on the reading shelf. Set how far you got`);
}

function finishBook(bookId) {
  const book = S.books.find(b => b.id === bookId);
  if (!book || book.done) return;

  // Whatever's between where you were and the last page counts as read TODAY — same rule as raising
  // "pages read" in the edit form. Without this, clicking "Done!" on a book you hadn't fully logged
  // silently dropped those pages: no reading-log entry, nothing in Stats, and it couldn't feed Pageling.
  const delta = book.totalPages - (book.pagesRead || 0);
  book.pagesBeforeFinish = book.pagesRead || 0;      // so "Mark unfinished" can put it back
  if (delta > 0) {
    book.finishLogId = uniqueId();
    S.logs.push({ id: book.finishLogId, date: today(), bookId: book.id, bookTitle: book.title, pages: delta });
    queuePageFlips(Math.min(6, Math.max(1, Math.ceil(delta / 10))));
  }

  book.done = true; book.finishedDate = today();
  book.pagesRead = book.totalPages;
  if (delta > 0) feedIfQuotaMet();
  if (S.activeBookId === bookId) {
    const next = S.books.find(b => !b.done);
    S.activeBookId = next ? next.id : null;
  }
  save(); render();
  startCelebration(book.title);
}
function removeBook(bookId) {
  S.books = S.books.filter(b => b.id !== bookId);
  if (S.activeBookId === bookId) {
    const next = S.books.find(b => !b.done);
    S.activeBookId = next ? next.id : null;
  }
  save(); render();
}
// ── THE CHEST ── books on hold. Everything about the book is kept, but it asks nothing of you until you
// pick it back up. Hunger is settled first, for the same reason as in toggleHibernate below.
function putInChest(bookId) {
  const book = S.books.find(b => b.id === bookId);
  if (!book || book.done) return;
  checkHunger();
  S.books = S.books.filter(b => b !== book);
  book.heldSince = today();
  S.chest.push(book);
  if (S.activeBookId === bookId) {
    const next = S.books.find(b => !b.done);
    S.activeBookId = next ? next.id : null;
  }
  // if this was the last goal standing between her and dinner today, today's reading now counts
  if (!isHibernating() && S.logs.some(l => l.date === today())) feedIfQuotaMet();
  save(); render();
  toast(`"${book.title}" is safe in the chest`);
}
function takeFromChest(bookId) {
  const book = S.chest.find(b => b.id === bookId);
  if (!book) return;
  checkHunger();
  S.chest = S.chest.filter(b => b !== book);
  if (book.startDate) book.startDate = addDays(book.startDate, daysBetween(book.heldSince, today()));   // time in the chest isn't "falling behind"
  delete book.heldSince;
  S.books.push(book);
  S.activeBookId = book.id;
  save(); render();
  toast(book.deadline && book.deadline < today() ? `"${book.title}" is back, but its deadline has passed. Edit it to set a new one` : `"${book.title}" is back on the reading shelf`);
}
function removeFromChest(bookId) {
  S.chest = S.chest.filter(b => b.id !== bookId);
  save(); render();
}

// Manual hibernation (e.g. for a trip). Hunger is settled first, so days already passed are judged
// under the OLD setting and only the days from now on get skipped (or counted again) — see mood.js.
// After a real break she wakes up happy; after a short one she's exactly as she was.
function toggleHibernate() {
  checkHunger();
  const rested = S.hibernating && wasRealBreak();
  S.hibernating = !S.hibernating;
  S.hibernateDays = S.hibernating ? [today()] : [];
  if (rested) { S.mood = 'happy'; if (S.feedUndo) S.feedUndo.mood = 'happy'; }
  save(); render();
  toast(`${wormName()} is ${S.hibernating ? 'hibernating 💤 Safe travels!' : rested ? 'back from a real break, rested and happy 💚' : 'awake again 🐥'}`);
}
function saveLeisureQuota() {
  const v = parseInt(document.getElementById('leisure-quota').value);
  S.leisureQuota = isNaN(v) ? 0 : v;
  save(); render();
}
// ── URGENT-BOOK PACE ─────────────────────────────────────────────────────────
// Days left until the deadline: negative once it's passed, 0 if it's today, 1 if it's tomorrow (read
// what's left TODAY to make it), and so on.
function daysUntilDeadline(book) {
  return book.deadline ? daysBetween(today(), book.deadline) : null;
}

// Pages remaining, spread over days left, as a per-day pace (clamped to at least 1 day, so "due today"
// or "overdue" still gives a real number instead of Infinity).
function paceFor(remainingPages, daysLeft) {
  return Math.ceil(Math.max(0, remainingPages) / Math.max(1, daysLeft));
}

// The daily pace needed FROM RIGHT NOW to finish by the deadline: everything still left in the book —
// which DOES include whatever you've already read today — spread over the days left. Recalculates live,
// so it drops as you read. This is the number shown to you everywhere: the pace-warning, the Deadlines
// panel, the shelf sub-line, the hover tooltip.
function neededDailyPace(book) {
  if (!book.deadline) return book.dailyGoal || 0;
  return paceFor(book.totalPages - (book.pagesRead || 0), daysUntilDeadline(book));
}

// The goal shown to you: whichever is bigger, your chosen daily goal or the live pace the deadline needs
// right now — max(goal, avg), avg = pages left / days left. A goal too low to make the deadline (e.g.
// 200pp due tomorrow, goal only 100/day) is bumped up; a goal already ahead of the minimum pace is left
// exactly as you set it.
function effectiveDailyGoal(book) {
  if (book.type !== 'urgent' || book.done) return 0;
  return Math.max(book.dailyGoal || 0, neededDailyPace(book));
}

// Pages read on this book before TODAY started — book.pagesRead with whatever you've logged today
// subtracted back out. Only used by feedTargetToday(), below.
function pagesReadBeforeToday(book) {
  return Math.max(0, (book.pagesRead || 0) - todayPagesForBook(book.id));
}

// The goal used ONLY to decide "have I read enough today" — today's tally, and whether to feed Pageling.
// Same idea as effectiveDailyGoal(), but fixed at what was needed at the START of today instead of
// recalculated as you log pages. Without that freeze, a book with one day left would look "done for
// today" after only HALF of it was read, because the live remaining count would keep shrinking to chase
// whatever you'd already logged — the SAME live number that makes effectiveDailyGoal() correctly
// responsive elsewhere becomes a moving target here, trivially easy to "meet". effectiveDailyGoal() is
// the number to show the user; this one is only for the met-or-not check.
function feedTargetToday(book) { return book.type !== 'urgent' || book.done ? 0 : startOfDayTarget(book); }
function startOfDayTarget(book) {
  if (!book.deadline) return book.dailyGoal || 0;
  return Math.max(book.dailyGoal || 0, paceFor(book.totalPages - pagesReadBeforeToday(book), daysUntilDeadline(book)));
}

// How many pages you'd have read by now if you'd kept to your ORIGINAL daily goal every day since you
// started this book (book.startDate) — 0 until the book has had at least one full day to show progress.
// Uses today's dailyGoal for the whole span; if you've changed the goal since starting, this is a
// simplification (it doesn't remember what the goal used to be on each earlier day).
function expectedProgressByNow(book) {
  if (!book.startDate) return 0;
  const daysElapsed = Math.max(0, daysBetween(book.startDate, today()));
  return Math.min(book.totalPages, (book.dailyGoal || 0) * daysElapsed);
}

// How far behind that original schedule you are, in pages (0 if you're on pace or ahead of it).
function pagesBehindSchedule(book) {
  return Math.max(0, expectedProgressByNow(book) - (book.pagesRead || 0));
}

// The pace that clears that deficit by the deadline on top of your normal daily goal: goal + (pages
// behind, spread over the days left). Shown in the Deadlines panel as how much to catch up.
function catchUpPace(book) {
  const behind = pagesBehindSchedule(book);
  if (behind <= 0) return book.dailyGoal || 0;
  const daysLeft = book.deadline ? Math.max(1, daysUntilDeadline(book)) : 1;
  return (book.dailyGoal || 0) + Math.ceil(behind / daysLeft);
}

// The pace-realism message shown under "Feed Pageling" for the book you're currently reading.
function paceWarning(book) {
  if (!book || !book.deadline || book.done) return null;
  const daysLeft = daysUntilDeadline(book);
  if (daysLeft < 0) return `⚠ Deadline was ${-daysLeft} day${daysLeft === -1 ? '' : 's'} ago!`;
  const remaining = book.totalPages - (book.pagesRead || 0);
  if (remaining <= 0) return null;
  const needed = neededDailyPace(book);
  if (needed > (book.dailyGoal || 0)) {
    const due = daysLeft === 0 ? 'today' : daysLeft === 1 ? 'in 1 day' : `in ${daysLeft} days`;
    return `⚠ ${book.dailyGoal || 0} pp/day won't make it, so it's bumped to ${needed} pp/day (due ${due})`;
  }
  return null;
}
