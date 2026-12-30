/* ══════════════════════════════════════════════
   LOG EDITING — fix a page count or delete an entry in the Reading log.
   Changing a log also corrects that book's "pages read"; changing TODAY's logs can also
   feed / un-feed Pageling (see feedIfQuotaMet / unfeedIfQuotaUnmet in reading.js).
   Depends on: state, reading, toast, ui (render)
══════════════════════════════════════════════ */

let editingLogId = null;      // the log entry currently showing its page-count box (or null)

// Add `delta` pages to the log's book. Finished books are always at their full page count, so leave them.
function adjustBookPages(bookId, delta) {
  const book = S.books.find(b => b.id === bookId) || S.chest.find(b => b.id === bookId);
  if (book && !book.done) book.pagesRead = Math.max(0, Math.min(book.totalPages, (book.pagesRead || 0) + delta));
}

function afterLogChange(log) {
  if (log.date === today()) { unfeedIfQuotaUnmet(); feedIfQuotaMet(); }
  save(); render();
}

function editLog(id)     { editingLogId = id; render(); }
function cancelLogEdit() { editingLogId = null; render(); }

function saveLogEdit(id) {
  const log = S.logs.find(l => l.id === id);
  if (!log) return;
  const input = document.getElementById('log-edit-input');
  const pages = parseInt(input ? input.value : '');
  if (!pages || pages < 1) { toast('Enter a page count of 1 or more'); return; }
  adjustBookPages(log.bookId, pages - log.pages);
  fixPetals(log.date, pages - log.pages);
  log.pages = pages;
  editingLogId = null;
  afterLogChange(log);
  toast('Log entry updated ✎');
}

function deleteLog(id) {
  const log = S.logs.find(l => l.id === id);
  if (!log) return;
  S.logs = S.logs.filter(l => l.id !== id);
  adjustBookPages(log.bookId, -log.pages);
  fixPetals(log.date, -log.pages);
  editingLogId = null;
  afterLogChange(log);
  toast('Log entry deleted');
}
