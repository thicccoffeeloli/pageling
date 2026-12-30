/* ══════════════════════════════════════════════
   ROOM SCENE — puts the room together. The still parts are kept on a hidden layer, so a phone only has to
   repaint the moving ones, and it does that FRAMES_PER_SECOND times a second (like a hand-drawn cartoon).
   Depends on: everything in room/ above it. Provides renderScene(), which main.js calls.
══════════════════════════════════════════════ */

const FRAMES_PER_SECOND = 24;
let _bookHitRegions = [];                     // (the shared drawing code in js/pixel fills this in)
let _roomVersion = 0, _lastFrame = 0;         // _roomVersion is bumped by render()
const _still = {};                            // for each room: { layer: its still parts, key: what they were painted for }

const STARS = [[70, -190], [140, -110], [-200, -40], [205, -40], [60, -80], [-40, -215], [-60, 25], [120, 50], [-165, 25], [190, 60]];

// The still parts of the room we're in, repainted only when something changed. Returns what they were painted for.
function paintStillParts(ctx, width) {
  const still = stillThings(), held = !_drag ? [] : Object.keys(still).filter(id => id === _drag.id || (FURNITURE[id].on === _drag.id && !savedShift(id)));     // being dragged: painted on top instead
  const now = new Date(), key = [_roomVersion, held, localDate(now), now.getHours(), Math.floor(now.getMinutes() / 5), width].join();
  const s = _still[_here] = _still[_here] || { layer: document.createElement('canvas') };
  if (key !== s.key) {
    s.layer.width = width; s.layer.height = Math.round(width * 1.1);
    drawOn(s.layer.getContext('2d'), _artScale);
    drawStillRoom(held);
    s.key = key;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(s.layer, 0, 0);
  drawOn(ctx, _artScale);
  held.forEach(id => atFurniture(id, () => put(sticker('held-' + id, [0, 0, 1800, 1980], () => drawStillThing(id), _roomVersion))));
  return key;
}
function paintStandingDecor() {
  standingDecor().map(o => ({ ...o, feet: o.feet + shiftOf(o.id)[1] })).sort((a, b) => a.feet - b.feet).forEach(o => atFurniture(o.id, o.draw));
}
// Laptop: the gallery hangs on the pinboard. Nothing in it moves by itself, so it's only repainted after a change.
// (It's painted at the living room's size and shrunk by the page, so both rooms share the same stickers.)
let _galleryShows = '';
function paintGalleryPicture(width) {
  const canvas = $('gallery-scene'), now = new Date(), shows = [_roomVersion, localDate(now), width].join();
  if (shows === _galleryShows && !_drag) return;
  if (canvas.width !== width) { canvas.width = width; canvas.height = Math.round(width * 1.1); }
  paintStillParts(canvas.getContext('2d'), width);
  paintStandingDecor();
  _galleryShows = _drag ? '' : shows;
}

function renderScene() {
  const ms = performance.now();
  if (ms - _lastFrame < 1000 / FRAMES_PER_SECOND - 4) return;
  _lastFrame = ms;
  const canvas = document.getElementById('scene'), width = Math.min(1800, Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)));
  if (!width) return;
  if (canvas.width !== width) { canvas.width = width; canvas.height = Math.round(width * 1.1); _artScale = width / 1800; }
  if (!artReady()) { _lastFrame = 0; return; }
  if (bothRooms()) inThatRoom('gallery', () => paintGalleryPicture(width));
  const now = new Date(), ctx = canvas.getContext('2d');
  paintStillParts(ctx, width);

  const t = Date.now() / 1000 % 1e5, party = isCelebrating(), asleep = !party && isHibernating(), mood = party ? 'happy' : S.mood;
  const active = S.books.find(b => b.id === S.activeBookId && !b.done);
  if (_here === 'living' && getSkyForHour(now.getHours() + now.getMinutes() / 60).showStars) STARS.forEach(([dx, dy], i) => {
    const r = 9 + Math.sin(t * 2 + i * 1.9) * 4, [sx, sy] = shiftOf('window'), x = (RL.win.x + sx) * 10 + dx, y = (RL.win.y + sy) * 10 + dy;
    if (inFrontOfWindow(x / 10, y / 10)) return;
    stroke([[x - r, y], [x + r, y]], '#fff6c8', 4.5); stroke([[x, y - r], [x, y + r]], '#fff6c8', 4.5);
  });
  if (_here === 'gallery') { paintStandingDecor(); return; }
  atFurniture('ledge', () => drawSheep(t)); atFurniture('gauge', () => drawNeedle(mood, t));

  updatePet();
  const petOnSofa = ['couch', 'hopUp', 'hopDown'].includes(_pet.mode);
  const bowl = PET_THINGS.bowl, T = theme(), room = look().room;
  // everything standing on the floor, furthest back first. feet = the row it stands on.
  [
    { id: 'bed', feet: 160, draw: () => put(artLayer('pet-bed')) },
    { id: 'table', feet: 179, draw: () => { drawSideTable(); drawTea(t, party); } },
    { id: 'sofa', feet: 180, draw: () => put(sticker('sofa', [350, 1140, 1000, 700], () => drawSofa(T), room)) },
    { id: 'sofa', feet: 180.04, draw: () => {
      const book = active && !isHibernating();
      if (asleep) drawHibernatingSign(); else drawWorm(mood, t, { party });
      if (book) drawHeldBook(active, mood, t);                      // she holds it in front of her
    } },
    { id: 'bowl', feet: bowl.baseY, draw: drawBowl },
    { id: 'bottle', feet: 187, draw: drawBottle },
    ...standingDecor(),
    { feet: petOnSofa ? 180 + shiftOf('sofa')[1] + 0.05 : _pet.y, draw: () => drawPetNow(party, t) },
  ].map(o => ({ ...o, feet: o.feet + (o.id ? shiftOf(o.id)[1] : 0) })).concat(smallThings()).sort((a, b) => a.feet - b.feet)
    .forEach(o => { if (o.id) atFurniture(o.id, o.draw); else o.draw(); });
  if (party) drawParty();
}

// Cushions and plants: just in front of whatever they sit on, or in line with their own feet.
function smallThings() {
  return Object.keys(FURNITURE).filter(id => FURNITURE[id].loose).map(id => {
    const on = seatOf(id), [, y, , h] = areaOf(id), front = { sofa: 180, table: 179, bed: 160 }[on];
    return { feet: front ? front + shiftOf(on)[1] + 0.02 : y + h, draw: () => atFurniture(id, () => put(artLayer(FURNITURE[id].art))) };
  });
}

// Is something hanging over this bit of the window?
function inFrontOfWindow(x, y) {
  return Object.keys(FURNITURE).some(id => { if (id === 'window' || !inRoom(id) || FURNITURE[id].floor || FURNITURE[id].loose) return false; const [ax, ay, w, h] = areaOf(id); return x > ax && x < ax + w && y > ay && y < ay + h; });
}

function drawTea(t, party) {
  const x = RL.mug.x * 10, y = RL.mug.y * 10;
  if (party) {
    put(artLayer('cupcake'), x - 82, y - 192);
    return;
  }
  put(artLayer('mug'));
  [-20, 18].forEach((dx, k) => {
    _g.globalAlpha = 0.5 + Math.sin(t * 1.5 + k) * 0.15;
    stroke([0, 1, 2, 3, 4].map(i => [x - 18 + dx + Math.sin(t * 2 + i * 1.3 + k * 2) * 10, y - 118 - i * 17]), '#ffffff', 9);
  });
  _g.globalAlpha = 1;
}

function drawParty() {
  _celebration.confetti.forEach((c, i) => {
    c.y += c.vy * 2.5; c.x += c.vx * 2.5 + Math.sin(c.y * 0.1 + c.phase) * 0.35;
    if (c.y > PH) Object.assign(c, newConfetti(false));
    _g.save(); _g.translate(c.x * 10, c.y * 10); _g.rotate(c.phase + c.y * 0.06); _g.fillStyle = c.col;
    if (i % 3) _g.fillRect(-13, -8, 26, 16); else { _g.beginPath(); _g.arc(0, 0, 11, 0, 7); _g.fill(); }
    _g.restore();
  });
  put(sticker('banner', [-560, -140, 1120, 290], () => {
    shape(boxy(-520, -100, 1040, 205, 60), '#fff3c4', { ink: '#c0392b', w: 13, gap: 24, strong: 0.5 });
    writeInside('Book done!', -480, -78, 960, 86, '#e0403a'); writeFit(_celebration.title, 0, 58, 66, 940, '#3f7a34');
  }, _celebration.title), 900, 400);
}
