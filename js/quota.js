/* ══════════════════════════════════════════════
   DAILY QUOTA — has today's reading goal been met?
   Depends on: state.js, books.js (feedTargetToday)
══════════════════════════════════════════════ */

function todayPagesForBook(bookId) {
  return logsToday().filter(l => l.bookId === bookId).reduce((s,l) => s+l.pages, 0);
}
function todayLeisurePages() {
  return logsToday().reduce((acc, l) => {
    const b = S.books.find(b => b.id === l.bookId) || S.chest.find(b => b.id === l.bookId);   // pages still count if you then put the book away
    return (b && b.type === 'leisure') ? acc + l.pages : acc;
  }, 0);
}
function quotaMet() {
  for (const b of S.books) {
    if (b.done || b.type !== 'urgent') continue;
    if (todayPagesForBook(b.id) < feedTargetToday(b)) return false;   // fixed at the start of today — see books.js
  }
  const hasLeisure = S.books.some(b => !b.done && b.type === 'leisure');
  if (hasLeisure && S.leisureQuota > 0 && todayLeisurePages() < S.leisureQuota) return false;
  return true;
}

// True when there's genuinely nothing she needs to read today: no urgent book with a daily goal, and
// no leisure quota in effect (either it's 0, or there's no unfinished leisure book to apply it to). When
// this is true she hibernates — asleep, not getting hungry — instead of withering away
// for a "goal" that doesn't exist. See mood.js (checkHunger), ui.js (renderMood) and
// room/draw-worm.js (drawHibernatingSign). She wakes the moment a daily goal applies again.
function isHibernating() {
  if (S.hibernating) return true;                // switched on by hand (the "Hibernate" button)
  const hasUrgentGoal  = S.books.some(b => !b.done && b.type === 'urgent' && (b.dailyGoal || 0) > 0);
  const hasLeisureGoal = S.leisureQuota > 0 && S.books.some(b => !b.done && b.type === 'leisure');
  return !hasUrgentGoal && !hasLeisureGoal;
}
// Someone new, before their first book: there's nothing to be hungry for, but she's up to say hello.
function isNewHere() { return !S.hibernating && !S.books.length && !S.logs.length; }
// Should the room show her asleep (the note, the low lights)? Not for someone new, and never while she gives the tour.
function looksAsleep() { return isHibernating() && !isNewHere() && !document.getElementById('tour').open; }
