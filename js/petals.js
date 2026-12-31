/* ══════════════════════════════════════════════
   PETALS — earned by reading past the day's goal, spent on paintings and things (room/decor.js).
   Saved: S.petalDays = petals earned on each day, S.owned = what was bought and for how much.
   What you have to spend (START_PETALS included) is always worked out from those two, so syncing can't lose or double any.
   Depends on: state, quota, books (startOfDayTarget) — called only at runtime
══════════════════════════════════════════════ */

// Today's goal, all books together, and the pages that count towards it. A book you finished or put away
// today still had its goal this morning, so finishing one doesn't turn its pages into extra ones.
function petalSums() {
  const read = logsToday().filter(l => !l.catchUp), pagesOf = b => read.filter(l => l.bookId === b.id).reduce((n, l) => n + l.pages, 0);
  const open = S.books.filter(b => !b.done || b.finishedDate === today()), away = S.chest.filter(b => b.heldSince === today());
  const urgent = b => b.type === 'urgent', leisure = b => !urgent(b), add = (list, f) => list.reduce((n, b) => n + f(b), 0);
  const target = b => Math.min(startOfDayTarget(b), b.totalPages - pagesReadBeforeToday(b));      // can't be asked for more than is left
  let goal = add(open.filter(urgent), target) + add(away.filter(urgent), b => Math.min(target(b), pagesOf(b)));
  if (open.some(leisure)) goal += S.leisureQuota;
  else goal += Math.min(S.leisureQuota, add(away.filter(leisure), pagesOf));
  return { goal, pages: add([...S.books, ...S.chest], pagesOf) };
}
function petalsToday() {
  const { goal, pages } = petalSums();
  return goal > 0 && quotaMet() ? Math.max(0, pages - goal) : 0;            // no goal at all = nothing to go past
}
function petalBalance() {
  const now = today(), earned = Object.entries(S.petalDays).reduce((n, [day, p]) => n + (day === now ? 0 : p), petalsToday());
  return START_PETALS + earned - Object.entries(S.owned).reduce((n, [k, p]) => n + (k.startsWith('decor:') ? p : 0), 0);
}
const PETAL = '<span class="petal">🌸</span>';                  // the new room shows the drawn petal instead (css/room.css)
const petalWord = n => `${n} petal${n === 1 ? '' : 's'}`;

// Called on every save: writes down today's petals, because tomorrow today's goals are no longer known.
function countPetals() {
  const n = petalsToday();
  if (n) S.petalDays[today()] = n; else delete S.petalDays[today()];
}
// Fixing the reading log of an earlier day: that day's petals go up or down with it.
function fixPetals(day, pages) {
  if (day !== today() && S.petalDays[day]) S.petalDays[day] = Math.max(0, S.petalDays[day] + pages);
}
