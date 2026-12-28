/* ══════════════════════════════════════════════
   SKY — the colours of the window across the day. Edit the table to restyle the sky.
   Each row is a moment in the day; between two rows the colours blend smoothly.
   Colours must be #rrggbb hex.  First row must be hour 0 and last row hour 24.
   Depends on: pixel/engine (lerpCol) — only called at draw time
══════════════════════════════════════════════ */

const SKY_KEYS = [
  //  hour    top         middle      horizon
  [  0,    '#03061a',  '#07102a',  '#0d1838' ],   // night
  [  4.5,  '#03061a',  '#07102a',  '#0d1838' ],
  [  5.5,  '#151d4e',  '#4a2a6a',  '#a04a70' ],   // pre-dawn: indigo -> plum -> rose
  [  6.25, '#28367a',  '#c65a7a',  '#ff8f45' ],   // first light
  [  7,    '#4a76bc',  '#f4a068',  '#ffc45c' ],   // SUNRISE: peach + golden orange
  [  8,    '#4a88ca',  '#9cc4e6',  '#ffe2a8' ],   // morning haze
  [  9,    '#2860b8',  '#4888d0',  '#90c8f0' ],   // day
  [ 16,    '#2860b8',  '#4888d0',  '#90c8f0' ],
  [ 17.5,  '#3870c0',  '#5898d8',  '#a0d0f0' ],
  [ 18.25, '#4a68b0',  '#f2a460',  '#ffd070' ],   // golden hour
  [ 19,    '#3c3a86',  '#ee7a3c',  '#ffae3c' ],   // SUNSET: orange
  [ 19.75, '#221e56',  '#a04068',  '#f0783c' ],   // dusk: orange fading into plum
  [ 20.5,  '#0e1030',  '#281848',  '#3a1848' ],
  [ 22,    '#03061a',  '#07102a',  '#0d1838' ],   // night
  [ 24,    '#03061a',  '#07102a',  '#0d1838' ],
];

// Sky gradient colours for an hour (0-24, fractional): top / middle / horizon of the window.
function skyColorsAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < SKY_KEYS.length - 2 && h >= SKY_KEYS[i + 1][0]) i++;
  const a = SKY_KEYS[i], b = SKY_KEYS[i + 1];
  const t = (h - a[0]) / (b[0] - a[0]);
  return { skyA: lerpCol(a[1], b[1], t), skyB: lerpCol(a[2], b[2], t), skyC: lerpCol(a[3], b[3], t) };
}
