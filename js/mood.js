/* ══════════════════════════════════════════════
   HUNGER / MOOD LOGIC
   Depends on: state.js, config/settings (FIRST_DAY, HUNGER), quota (isHibernating) — called only at
               runtime (same pattern as books.js calling things below it), so load order doesn't matter.
══════════════════════════════════════════════ */

const MOODS = ['happy','hungry','starving','withering'];

function advanceMood() {
  const i = MOODS.indexOf(S.mood);
  if (i < MOODS.length - 1) S.mood = MOODS[i + 1];
}
function recoverMood() {
  const i = MOODS.indexOf(S.mood);
  if (i > 0) S.mood = MOODS[i - 1];
}

// Makes her hungrier for every FULLY PASSED day, from FIRST_DAY on, on which she wasn't fed
// (HUNGER.stepsPerMissedDay steps each) and resets the streak. Each day is counted exactly once:
// S.lastMoodDay remembers the last day already counted, so opening the app again (or leaving it open)
// never double-counts. A day only counts once it's completely over, so today can still be saved by
// feeding her tonight. Returns true if anything changed, so the caller can save + redraw.
function checkHunger() {
  const yesterday = addDays(today(), -1);
  const before = S.mood + '|' + S.streak + '|' + S.lastMoodDay + '|' + S.firstDay;

  // Counting starts (or restarts) from FIRST_DAY: she begins day 1 happy. This is also the one time we
  // rebuild which days she was fed, from the reading log, because we have no other record of them.
  const restarting = S.firstDay !== FIRST_DAY;
  if (restarting) {
    S.firstDay = FIRST_DAY;
    S.mood = 'happy';
    S.lastMoodDay = addDays(FIRST_DAY, -1);
  }
  const fedDays = new Set(restarting ? S.logs.map(l => l.date) : []);
  if (S.lastFedDate) fedDays.add(S.lastFedDate);

  let d = S.lastMoodDay;
  while (d < yesterday) {
    d = addDays(d, 1);
    // She was fed that day, or (best guess — like expectedProgressByNow in books.js, this uses TODAY's
    // goals as a stand-in for each earlier day, since we don't keep a history of them) there was no
    // reading goal in effect at all that day, so there was nothing to miss.
    if (fedDays.has(d) || isHibernating()) continue;
    for (let i = 0; i < HUNGER.stepsPerMissedDay; i++) advanceMood();
    S.streak = 0;                                                   // a missed day ends the streak (best streak is kept)
  }
  S.lastMoodDay = d > yesterday ? yesterday : d;
  return before !== S.mood + '|' + S.streak + '|' + S.lastMoodDay + '|' + S.firstDay;
}

/* ── REAL BREAK, OR JUST SAVING THE STREAK? ── */
// While she hibernates by hand, note each day the app is opened. (Not when it's only open in the background.)
// Returns true if today was new, so the caller can save.
function noteHibernateVisit() {
  if (!S.hibernating || document.hidden || S.hibernateDays.includes(today())) return false;
  S.hibernateDays = [...S.hibernateDays, today()].sort();
  return true;
}
// Was the app left alone for more than REAL_BREAK_DAYS in a row during this hibernation?
function wasRealBreak() {
  const days = [...S.hibernateDays, today()];
  return days.some((d, i) => i > 0 && daysBetween(days[i - 1], d) > REAL_BREAK_DAYS);
}
