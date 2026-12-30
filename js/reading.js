/* ══════════════════════════════════════════════
   LOG READING — the "Log pages" button, and the rules for feeding Pageling
   Depends on: state, mood, quota, toast, ui (render)   (logs.js reuses feedIfQuotaMet / unfeedIfQuotaUnmet)
══════════════════════════════════════════════ */

// If today's goals are met and Pageling hasn't been fed yet today, feed her: recover a mood step and
// extend the streak. Remembers the old values so that editing/deleting a log can undo it.
// checkHunger() (mood.js) is what ends a streak: it zeroes it for every missed day and skips days she was
// hibernating. So settle any days that have passed first, then simply add one.
function feedIfQuotaMet() {
  checkHunger();
  if (!(quotaMet() && S.lastFedDate !== today())) return;
  S.feedUndo = { mood: S.mood, streak: S.streak, bestStreak: S.bestStreak, lastFedDate: S.lastFedDate };
  recoverMood();
  S.streak++;
  if (S.streak > (S.bestStreak || 0)) S.bestStreak = S.streak;
  S.lastFedDate = today();
}

// If a log change means today's goals are no longer met, undo today's feeding (mood + streak).
function unfeedIfQuotaUnmet() {
  if (S.lastFedDate === today() && !quotaMet() && S.feedUndo) {
    Object.assign(S, S.feedUndo);
    delete S.feedUndo;
  }
}

// Switches between "Pages read" (how many pages this session) and "Up to page" (the page number
// you've reached — the app works out the difference itself). The choice is remembered.
function setLogMode(mode) {
  S.logMode = mode;
  document.getElementById('log-pages').value = '';
  save();
  render();
}

function logReading() {
  const bookId = document.getElementById('log-book-select').value;
  const raw = parseInt(document.getElementById('log-pages').value);
  if (!bookId || !raw || raw < 1) { toast('Pick a book and enter pages'); return; }
  const book = S.books.find(b => b.id === bookId);
  if (!book) return;

  // Where this session gets you to. "Up to page" gives that directly; "Pages read" adds to where you were.
  // Either way you can't read past the last page.
  const current = book.pagesRead || 0;
  const upTo = Math.min(S.logMode === 'page' ? raw : current + raw, book.totalPages);
  const pages = upTo - current;
  if (pages <= 0) { toast(`You're already at page ${current} of "${book.title}"`); return; }

  const petalsBefore = petalsToday();
  S.logs.push({ id: uniqueId(), date: today(), bookId, bookTitle: book.title, pages });
  book.pagesRead = (book.pagesRead || 0) + pages;
  S.activeBookId = bookId;
  queuePageFlips(Math.min(6, Math.max(1, Math.ceil(pages / 10))));   // she flips through what you just read

  feedIfQuotaMet();

  document.getElementById('log-pages').value = '';
  save();
  render();
  const earned = petalsToday() - petalsBefore;
  toast(`${wormName()} munched ${pages} pages 📖` + (earned > 0 ? ` You earned ${petalWord(earned)} 🌸` : ''));
}
