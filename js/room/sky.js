/* ══════════════════════════════════════════════
   SKY — everything outside the window: the sky, the sun, the moon with its real phase, the stars and the hills.
   The sun and stars are three drawings each (art/layers/sun-1..3, stars-1..3), shown in turn. The moon is two: full and dark.
   The sky's colours through the day are in config/sky.js.
   Depends on: config/sky, config/settings (MOON_HEMISPHERE), room/crayon, room/art-layers, room/looks, room/layout, room/draw-room (big, dyed)
══════════════════════════════════════════════ */

const SKY_FRAMES = 3, SKY_FRAME_MS = 380;     // how many drawings, and how long each one shows
let _skyFrame = 0;                            // which one is being painted (room/scene.js)
let _skyTest = {};                            // test mode: { hour, phase } instead of the real ones

function skyHour() { const now = new Date(); return _skyTest.hour ?? now.getHours() + now.getMinutes() / 60; }

// What's in the sky at an hour (0-24): its colours, and whether the sun is 'high' or 'low', the moon is out, and the stars.
function getSky(hour) {
  return { ...skyColorsAt(hour), sun: hour < 6 || hour >= 19 ? null : hour >= 9 && hour < 17.5 ? 'high' : 'low', moon: hour < 6 || hour >= 19, stars: hour < 6 || hour >= 19.75 };
}

/* ── THE MOON ── the real phase for today's date, give or take half a day. MOON_HEMISPHERE says which way round it looks. */
// Where we are in the moon's cycle: 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter.
function moonPhase(date = new Date()) {
  if (_skyTest.phase !== undefined) return _skyTest.phase;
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

// The dark moon, with the lit part of the full moon on top.
function drawMoon(x, y) {
  const phase = moonPhase(), lit = moonLit(phase), side = (phase < 0.5 ? 1 : -1) * (MOON_HEMISPHERE === 'south' ? -1 : 1), r = 60;
  put(sticker('moon', [-75, -75, 150, 150], () => {
    if (lit > 0.98) { put(artLayer('moon-full')); return; }
    put(artLayer('moon-dark'));
    if (lit < 0.02) return;
    const share = Math.max(0.18, Math.min(0.82, lit));                                         // even the thinnest crescent can be seen
    const at = (a, w) => [w * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)], turns = Array.from({ length: 25 }, (_, i) => i * 7.5 - 90);
    const shade = turns.map(a => at(a, -side * (share - 0.5) * 2 * r));                          // where the light stops
    _g.save(); _g.clip(toPath([...turns.map(a => at(a, side * (r + 20))), [0, r + 20], ...shade.slice().reverse(), [0, -r - 20]])); put(artLayer('moon-full')); _g.restore();
    _g.save(); _g.clip(toPath(oval(0, 0, r - 4, r - 4))); line(shade, '#4e4e74', 5); _g.restore();
  }, phase.toFixed(3)), x, y);
}

/* ── THE VIEW ── */
// Outside the window: the hills in art/view/ (with their clouds only in a blue sky), or your own picture (Paint sheet), kept
// in the save (S.look.view), so it's private and syncs. The bottom edge sits at the bottom of the window; see-through parts show the sky.
const _hills = { 'hills': loadPicture('art/view/hills.webp'), 'hills-clouds': loadPicture('art/view/hills-clouds.webp') };
let _view = null;
// Leaves only the land in a picture with a see-through sky: going up from the bottom, everything until the first cloud or gap.
function wipeClouds() {
  const cv = _g.canvas, W = cv.width, H = cv.height, all = _g.getImageData(0, 0, W, H), d = all.data;
  if (!d.some((v, i) => i % 4 === 3 && i < W * H && v < 20)) return;             // no see-through sky: an ordinary photo, leave it whole
  for (let x = 0; x < W; x++) {
    let y = H - 1;
    for (; y >= 0; y--) { const i = (y * W + x) * 4; if (y < H - 3 && (d[i + 3] < 200 || Math.min(d[i], d[i + 1], d[i + 2]) > 165)) break; }
    for (; y >= 0; y--) d[(y * W + x) * 4 + 3] = 0;
  }
  _g.putImageData(all, 0, 0);
}
function viewPicture(blue) {
  const src = look().view;
  if (src && (!_view || _view.src !== src)) { _view = new Image(); _view.onload = _view.onerror = repaintEverything; _view.src = src; }
  return src && !(_view.complete && !_view.naturalWidth) ? _view : _hills[blue ? 'hills-clouds' : 'hills'];
}
function drawViewPicture(cx, cy, r, night, blue) {
  const im = viewPicture(blue);
  if (!im.complete || !im.naturalWidth) return;                    // still loading: just sky for a moment
  const w = r * 2 + 40, h = w * im.naturalHeight / im.naturalWidth;
  put(sticker('view', [0, 0, w, h], () => {
    _g.imageSmoothingQuality = 'high'; _g.drawImage(im, 0, 0, w, h);
    if (im === _view && !blue) wipeClouds();                       // its clouds only belong in a blue sky
    _g.globalCompositeOperation = 'source-atop'; _g.globalAlpha = night * 1.2; _g.fillStyle = '#1c2a5a'; _g.fillRect(0, 0, w, h);      // darker in the evening
    _g.globalAlpha = 1; _g.globalCompositeOperation = 'source-over';
  }, blue + '|' + night + im.src.length + im.src.slice(-40)), cx - w / 2, cy + r + 8 - h);
}

/* ── THE WINDOW ── */
const STAR_GROUPS = [[130, -105, 0.95], [-140, 84, 0.72], [130, 84, 0.72]];       // from the middle of the window: x, y, size
function drawBigWindow(T) {
  const sky = getSky(skyHour()), { x: cx, y: cy, r } = big(RL.win), glass = oval(cx, cy, r + 6, r + 6), day = sky.sun === 'high';
  _g.save(); _g.clip(toPath(glass));
  put(sticker('sky', [cx - r - 10, cy - r - 10, r * 2 + 20, r * 2 + 20], () => {
    const grad = _g.createLinearGradient(0, cy - r, 0, cy + r);
    [[0, sky.skyA], [0.45, sky.skyB], [1, sky.skyC]].forEach(([at, c]) => grad.addColorStop(at, day ? lerpCol(c, '#c4ecff', 0.5) : lerpCol(c, '#6a7ad8', sky.stars ? 0.28 : 0)));
    _g.fillStyle = grad; _g.fillRect(cx - r - 10, cy - r - 10, r * 2 + 20, r * 2 + 20);
    scribble(glass, day ? lerpCol(sky.skyB, '#c4ecff', 0.5) : sky.skyB, { angle: -0.4, gap: 20, strong: 0.55 });
  }, [sky.skyA, sky.skyB, sky.skyC, sky.stars].join()));
  if (sky.stars) STAR_GROUPS.forEach(([x, y, size]) => put(artLayer('stars-' + (_skyFrame + 1)), cx + x, cy + y, { sx: size, sy: size }));
  if (sky.moon) drawMoon(cx - 110, cy - 105);
  if (sky.sun) put(artLayer('sun-' + (_skyFrame + 1)), cx - 105, day ? cy - 110 : cy + 28, { sx: 1.2, sy: 1.2 });
  const [red, , blue] = sky.skyB.match(/\w\w/g).map(v => parseInt(v, 16)), isBlue = !!sky.sun && blue - red > 90;      // a properly blue sky, not sunrise or sunset
  drawViewPicture(cx, cy, r, sky.moon ? 0.55 : day ? 0 : 0.25, isBlue);
  _g.restore();
  put(artLayer('window-frame'));
  put(artLayer('plank'), 0, 8);                                    // the sill
  put(artLayer('curtains', dyed(T, T.curt, 0.6)));
  put(artLayer('curtain-rod'));
}
