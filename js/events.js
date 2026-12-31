/* ══════════════════════════════════════════════
   EVENTS — every button / input in the page is wired to its function HERE.
   (room.html has no onclick="" attributes.) To see what a button does, find its id below.
   Depends on: reading, books, ui
══════════════════════════════════════════════ */

const $ = id => document.getElementById(id);

// Feed Pageling panel
$('log-btn').addEventListener('click', logReading);
$('log-mode-delta').addEventListener('click', () => setLogMode('delta'));
$('log-mode-page').addEventListener('click', () => setLogMode('page'));
// Picking a book in the dropdown makes it the ACTIVE book: Pageling picks it up off the shelf.
$('log-book-select').addEventListener('change', e => {
  S.activeBookId = e.target.value || null;
  save(); render();
});

// Add-book form
$('add-book-btn').addEventListener('click', toggleAddBook);
$('cancel-add-btn').addEventListener('click', toggleAddBook);
$('confirm-add-btn').addEventListener('click', saveBook);
$('reopen-btn').addEventListener('click', reopenBook);
$('color-picker').addEventListener('click', e => {
  const sw = e.target.closest('.color-swatch');
  if (sw) pickFormColor(Number(sw.dataset.color));
});
$('own-color-input').addEventListener('input', e => pickFormColor(e.target.value));
$('own-color-input').addEventListener('click', e => pickFormColor(e.target.value));       // (so the first colour it shows counts too)
$('type-leisure').addEventListener('click', () => selectType('leisure'));
$('type-urgent').addEventListener('click', () => selectType('urgent'));
$('leisure-quota').addEventListener('change', saveLeisureQuota);
$('hibernate-btn').addEventListener('click', toggleHibernate);

// "Done!" / "✎" / "✕" buttons inside the book lists are created by ui.js with data-action + data-id,
// so one listener per list handles them all (they get rebuilt on every render).
const BOOK_ACTIONS = { finish: finishBook, remove: removeBook, edit: openBookForm };
['reading-list', 'finished-list'].forEach(listId => {
  $(listId).addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (btn) BOOK_ACTIONS[btn.dataset.action](btn.dataset.id);
  });
});

// Reading-log entries: ✎ fix the page count, ✕ delete, ✓ / ↩ while editing (Enter / Esc work too)
const LOG_ACTIONS = { 'edit-log': editLog, 'delete-log': deleteLog, 'save-log': saveLogEdit, 'cancel-log': cancelLogEdit };
$('log-history').addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (btn) LOG_ACTIONS[btn.dataset.action](btn.dataset.id);
});
$('log-history').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'log-edit-input') saveLogEdit(editingLogId);
  if (e.key === 'Escape' && editingLogId) cancelLogEdit();
});
