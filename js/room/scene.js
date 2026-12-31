/* ══════════════════════════════════════════════
   ROOM SCENE — puts the room together. The still parts are kept on a hidden layer, so a phone only has to
   repaint the moving ones, and it does that FRAMES_PER_SECOND times a second (like a hand-drawn cartoon).
   Depends on: everything in room/ above it. Provides renderScene(), which main.js calls.
══════════════════════════════════════════════ */

const FRAMES_PER_SECOND = 24;
let _roomVersion = 0, _lastFrame = 0;         // _roomVersion is bumped by render()
const _still = {};                            // for each room: { layer: its still parts, key: what they were painted for }

const _paintInto = (cv, draw, px = 0, py = 0) => { drawOn(cv.getContext('2d'), _artScale, -px / _artScale, -py / _artScale); draw(); return cv; };
// The still parts of the room we're in, repainted only when something changed. Returns what they were painted for.
function paintStillParts(ctx, width) {
  const still = stillThings(), held = !_drag ? [] : Object.keys(still).filter(id => id === _drag.id || (FURNITURE[id].on === _drag.id && !savedShift(id)));     // being dragged: painted on top instead
  const key = [_roomVersion, held, today(), Math.floor(skyHour() * 12), width].join();
  const s = _still[_here] = _still[_here] || {};
  if (key !== s.key) {
    _skyFrame = 0;
    s.layer = _paintInto(s.layer && s.layer.width === width ? s.layer : newCanvas(width, Math.round(width * 1.1)), () => drawStillRoom(held));
    // The sun and stars move: the same again for their other drawings, but only the bit where the window is.
    const [dx, dy] = shiftOf('window'), size = Math.ceil((RL.win.r + 1) * 20 * _artScale), corner = v => Math.round((v - RL.win.r - 1) * 10 * _artScale);
    s.sky = [];
    if (_here === 'living' && !held.includes('window')) {
      s.x = corner(RL.win.x + dx); s.y = corner(RL.win.y + dy);
      for (_skyFrame = 1; _skyFrame < SKY_FRAMES; _skyFrame++) s.sky.push(_paintInto(newCanvas(size, size), () => drawStillRoom(held), s.x, s.y));
      _skyFrame = 0;
    }
    s.key = key;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(s.layer, 0, 0);
  const sky = s.sky[Math.floor(Date.now() / SKY_FRAME_MS) % SKY_FRAMES - 1];
  if (sky) ctx.drawImage(sky, s.x, s.y);
  drawOn(ctx, _artScale);
  held.forEach(id => atFurniture(id, () => put(sticker('held-' + id, [0, 0, 1800, 1980], () => drawStillThing(id), _roomVersion))));
  return key;
}
function paintStandingDecor() {
  standingDecor().map(o => ({ ...o, feet: o.feet + shiftOf(o.id)[1] })).sort((a, b) => a.feet - b.feet).forEach(o => atFurniture(o.id, o.draw));
}
// Laptop: the gallery hangs on the pinboard. Nothing in it moves by itself, so it's only repainted after a change.
// (It's painted at the living room's size and shrunk by the page, so both rooms share the same stickers.)
let _galleryShows = '', _opened = false;
function paintGalleryPicture(width) {
  const canvas = $('gallery-scene'), shows = [_roomVersion, today(), width].join();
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
  if (!_opened) { _opened = true; LATER.forEach(artPicture); repaintEverything(); }
  if (_repaintAll) { _repaintAll = false; _galleryShows = ''; _roomVersion++; dropStickers(); drawRoomIcons(); }
  if (bothRooms()) inThatRoom('gallery', () => paintGalleryPicture(width));
  const ctx = canvas.getContext('2d');
  paintStillParts(ctx, width);

  const t = Date.now() / 1000 % 1e5, party = isCelebrating(), asleep = !party && isHibernating(), mood = party ? 'happy' : S.mood;
  const active = S.books.find(b => b.id === S.activeBookId && !b.done);
  if (_here === 'gallery') { paintStandingDecor(); return; }
  atFurniture('ledge', () => drawSheep()); atFurniture('gauge', () => drawNeedle(mood, t));

  // While the worm hibernates nobody can look after the chinchilla, so she stays with someone else. She comes back when the worm wakes up.
  if (asleep) _pet = null; else updatePet();
  const petOnSofa = _pet && ['couch', 'hopUp', 'hopDown'].includes(_pet.mode);
  const T = theme(), room = look().room;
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
    { id: 'bowl', feet: 187.4, draw: drawBowl },
    { id: 'bottle', feet: 187, draw: drawBottle },
    ...standingDecor(),
    ...(_pet ? [{ feet: petOnSofa ? 180 + shiftOf('sofa')[1] + 0.05 : _pet.y, draw: () => drawPetNow(party, t) }] : []),
  ].map(o => ({ ...o, feet: o.feet + (o.id ? shiftOf(o.id)[1] : 0) })).concat(smallThings()).sort((a, b) => a.feet - b.feet)
    .forEach(o => { if (o.id) atFurniture(o.id, o.draw); else o.draw(); });
  if (asleep) dimTheRoom();
  if (party) drawParty();
}

// Cushions and plants: just in front of whatever they sit on, or in line with their own feet.
function smallThings() {
  return Object.keys(FURNITURE).filter(id => FURNITURE[id].loose).map(id => {
    const on = seatOf(id), [, y, , h] = areaOf(id), front = { sofa: 180, table: 179, bed: 160 }[on];
    return { feet: front ? front + shiftOf(on)[1] + 0.02 : y + h, draw: () => atFurniture(id, () => put(artLayer(FURNITURE[id].art))) };
  });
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
    writeInside(PARTY_TEXT.headline, -480, -78, 960, 86, '#e0403a'); writeFit(_celebration.title, 0, 58, 66, 940, '#3f7a34');
  }, _celebration.title), 900, 400);
}

// Coming back to the app after a while is when a phone is most likely to have thrown the drawings away, and not all of them say so.
let _leftAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) _leftAt = Date.now(); else if (Date.now() - _leftAt > 20000) repaintEverything(); });
addEventListener('pageshow', e => { if (e.persisted) repaintEverything(); });
['scene', 'gallery-scene'].forEach(id => watchCanvas(document.getElementById(id)));
