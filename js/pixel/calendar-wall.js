/* ══════════════════════════════════════════════
   WALL CALENDAR — a little torn-page calendar hung on the wall, showing a big "days left" count for
   whichever urgent book is due soonest. Green/amber/red header band gives an at-a-glance read from
   across the room; hover it for the exact book and date.
   Depends on: pixel/engine (ptextScaled, textWidthScaled), config/palette, state, books
               (daysUntilDeadline) — books.js loads before this file, so no runtime-only quirk here.
══════════════════════════════════════════════ */

// The urgent, unfinished, deadlined book due soonest (most overdue if more than one is overdue). null
// if there are none.
function nearestUrgentBook() {
  const candidates = S.books.filter(b => !b.done && b.type === 'urgent' && b.deadline);
  if (!candidates.length) return null;
  return candidates.reduce((soonest, b) => daysUntilDeadline(b) < daysUntilDeadline(soonest) ? b : soonest);
}

function drawWallCalendar(L) {
  const x = 122, y = 40, w = 18, h = 20;
  const book = nearestUrgentBook();
  const daysLeft = book ? daysUntilDeadline(book) : null;

  // header colour: at-a-glance urgency (also used by the ring + shadow, so the whole card reads as one)
  const headerCol = daysLeft === null ? C.calNone
                   : daysLeft <= 1     ? C.calUrgent
                   : daysLeft <= 3     ? C.calSoon
                                       : C.calSafe;

  // two ring holes, hanging the card on a nail in the wall
  p(x + 4, y - 2, C.woodD); p(x + w - 5, y - 2, C.woodD);
  p(x + 4, y - 1, C.calRing); p(x + w - 5, y - 1, C.calRing);

  // card
  rect(x, y, w, h, C.calPage);
  rect(x, y, w, 3, headerCol);                          // torn-tab header band
  rect(x, y + 3, w, 1, C.calPageSh);                     // shadow line under the header
  rect(x, y + h - 1, w, 1, C.calPageSh);                 // bottom edge shading

  // "DUE" label, small
  const label = 'DUE';
  ptext(x + Math.round((w - textWidth(label)) / 2), y + 6, label, C.calPageSh);

  // the big number (or a dash / "!" when there's nothing to count)
  const big = daysLeft === null ? '--' : daysLeft < 0 ? '!' : String(Math.min(99, daysLeft));
  const bw = textWidthScaled(big, 2);
  ptextScaled(x + Math.round((w - bw) / 2), y + 12, big, headerCol, 2);

  // hover for the exact book + date
  const detail = book
    ? (daysLeft < 0 ? `Overdue by ${-daysLeft} day${daysLeft === -1 ? '' : 's'}`
     : daysLeft === 0 ? 'Due today' : daysLeft === 1 ? 'Due tomorrow' : `Due in ${daysLeft} days`) + ` · ${book.deadline}`
    : 'No urgent deadlines right now';
  _bookHitRegions.push({ x, y: y - 2, w, h: h + 2, type: 'calendar', title: book ? book.title : 'Wall calendar', detail });
}
