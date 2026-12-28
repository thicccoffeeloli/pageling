/* ══════════════════════════════════════════════
   MOON — the moon in the window shows the REAL phase for today's date.
   The phase is worked out from the date (the moon goes through its phases every 29.53 days), so it
   matches the moon outside, give or take half a day. From the Southern Hemisphere the moon looks
   flipped left-to-right compared with the north; MOON_HEMISPHERE (config/settings.js) sets which you get.
   Depends on: pixel/engine, config/palette, config/settings (MOON_HEMISPHERE)
══════════════════════════════════════════════ */

const MOON_R = 5;                                   // radius in art pixels

// Where we are in the moon's cycle: 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter.
function moonPhase(date = new Date()) {
  const SYNODIC_DAYS = 29.530588853;                // one full cycle
  const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);   // a new moon we know the exact time of
  const days = (date.getTime() - KNOWN_NEW_MOON) / 86400000;
  return (((days % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS) / SYNODIC_DAYS;
}

// How much of the disc is lit, 0..1.
function moonLit(phase) { return (1 - Math.cos(phase * 2 * Math.PI)) / 2; }

function moonPhaseName(phase) {
  if (phase < 0.03 || phase >= 0.97) return 'New moon';
  if (phase < 0.22) return 'Waxing crescent';
  if (phase < 0.28) return 'First quarter';
  if (phase < 0.47) return 'Waxing gibbous';
  if (phase < 0.53) return 'Full moon';
  if (phase < 0.72) return 'Waning gibbous';
  if (phase < 0.78) return 'Last quarter';
  return 'Waning crescent';
}

// Draw the moon centred on art-pixel (cx, cy), lit according to `phase`.
function drawMoon(cx, cy, phase) {
  const flip = MOON_HEMISPHERE === 'south' ? -1 : 1;             // south: the lit side is on the other side
  const lit = moonLit(phase), c = Math.cos(phase * 2 * Math.PI), waxing = phase < 0.5;

  // is the pixel at offset (dx, dy) from the centre in the lit part?
  const isLit = (dx, dy) => {
    if (lit < 0.02) return false;                                // new moon
    if (lit > 0.98) return true;                                 // full moon
    const w = Math.sqrt(Math.max(0, MOON_R * MOON_R - dy * dy)); // half-width of the disc on this row
    const x = dx * flip;
    return waxing ? x > w * c : x < -w * c;                      // the terminator is an ellipse edge
  };

  for (let dy = -MOON_R; dy <= MOON_R; dy++) for (let dx = -MOON_R; dx <= MOON_R; dx++) {
    if (dx * dx + dy * dy > MOON_R * MOON_R) continue;
    p(cx + dx, cy + dy, isLit(dx, dy) ? C.moon : C.moonDark);    // the dark side stays faintly visible
  }
  [[-2, 1], [-1, 3], [2, -2]].forEach(([ox, oy]) => {            // craters, only where it's lit
    const dx = ox * flip, dy = oy * flip;
    if (isLit(dx, dy)) p(cx + dx, cy + dy, C.spotD);
  });

  // hover the moon to see which phase it is (see interaction.js)
  _bookHitRegions.push({ x: cx - MOON_R, y: cy - MOON_R, w: MOON_R * 2 + 1, h: MOON_R * 2 + 1, type: 'moon',
                         title: moonPhaseName(phase), detail: Math.round(lit * 100) + '% lit' });
}
