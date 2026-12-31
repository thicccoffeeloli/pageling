/* ══════════════════════════════════════════════
   STATE + PERSISTENCE — the single state object S, localStorage, date helpers
   Depends on: config/settings (STORAGE_KEY)
══════════════════════════════════════════════ */

function defaultState() {
  return {
    mood: 'happy',
    streak: 0,
    bestStreak: 0,
    lastFedDate: null,
    firstDay: null,         // the FIRST_DAY the hunger count was started from (see mood.js)
    lastMoodDay: null,      // the last day whose hunger has already been counted (see mood.js)
    hibernating: false,     // manual hibernation toggle (e.g. travelling) — see quota.js isHibernating
    hibernateDays: [],      // while hibernating by hand: the day it began, and every day the app was opened since (see mood.js)
    leisureQuota: 10,
    logMode: 'delta',       // 'delta' = "pages read" (this session), 'page' = "up to page" (absolute) — see reading.js
    books: [],
    chest: [],              // books put on hold (see putInChest in books.js). Out of S.books, so no goals or hunger from them
    logs: [],        // {id, date, bookId, bookTitle, pages, catchUp?}   catchUp = pages read before the book was added
    petalDays: {},   // petals earned per day (see petals.js)
    owned: {},       // what was bought with them, and for how much (see room/decor.js)
    activeBookId: null,
    notes: '',               // the notepad on the pinboard
  };
}

let S = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch(e) {}
  return defaultState();
})();

function save() { countPetals(); localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); }
// Dates are 'YYYY-MM-DD' strings in YOUR local time zone (not UTC).
function localDate(d = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
// The time, plus three random digits, so two devices logging at the very same moment don't get the same id.
function uniqueId() { return Date.now() + String(Math.floor(Math.random() * 1000)).padStart(3, '0'); }
function today() { return localDate(); }
function logsToday() { const day = today(); return S.logs.filter(l => l.date === day); }
function thisMonth() { return today().slice(0, 7); }
function addDays(dateStr, n) {                                   // '2026-09-21', -1  ->  '2026-09-20'
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }
