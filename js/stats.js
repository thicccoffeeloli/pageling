/* ══════════════════════════════════════════════
   STATS — derived from logs + books
   Depends on: state.js
══════════════════════════════════════════════ */

function computeStats() {
  const totalPages = S.logs.reduce((s,l) => s+l.pages, 0);
  const booksDone  = S.books.filter(b => b.done).length;
  const daysRead   = new Set(S.logs.map(l => l.date)).size;
  const avgDay     = daysRead > 0 ? Math.round(totalPages / daysRead) : 0;
  const month      = thisMonth();
  const thisMonthP = S.logs.filter(l => l.date.startsWith(month)).reduce((s,l) => s+l.pages, 0);
  return { totalPages, booksDone, daysRead, avgDay, thisMonthP };
}
