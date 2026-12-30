/* ══════════════════════════════════════════════
   ROOM SCENE — puts the room together. The still parts are kept on a hidden layer, so a phone only has to
   repaint the moving ones, and it does that FRAMES_PER_SECOND times a second (like a hand-drawn cartoon).
   Depends on: everything in room/ above it. Provides renderScene(), which main.js calls.
══════════════════════════════════════════════ */

const FRAMES_PER_SECOND = 24;
let _bookHitRegions = [];                     // (used by the classic page's shared code)
let _stillLayer = null, _stillKey = '', _roomVersion = 0, _lastFrame = 0;     // _roomVersion is bumped by render()

const STARS = [[70, -190], [140, -110], [-200, -40], [205, -40], [60, -80], [-40, -215], [-60, 45], [120, 50], [-160, 60], [190, 60]];

function renderScene() {
  const ms = performance.now();
  if (ms - _lastFrame < 1000 / FRAMES_PER_SECOND - 4) return;
  _lastFrame = ms;
  const canvas = document.getElementById('scene'), width = Math.min(1800, Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)));
  if (!width) return;
  if (canvas.width !== width) { canvas.width = width; canvas.height = Math.round(width * 1.1); _artScale = width / 1800; }
  if (!artReady()) { _lastFrame = 0; return; }
  const still = stillThings(), held = !_drag ? [] : Object.keys(still).filter(id => id === _drag.id || (FURNITURE[id].on === _drag.id && !savedShift(id)));     // being dragged: painted on top instead
  const now = new Date(), key = [_roomVersion, held, localDate(now), now.getHours(), Math.floor(now.getMinutes() / 5), width].join();
  if (key !== _stillKey) {
    _stillLayer = _stillLayer || document.createElement('canvas');
    _stillLayer.width = width; _stillLayer.height = canvas.height;
    drawOn(_stillLayer.getContext('2d'), _artScale);
    drawStillRoom(held);
    _stillKey = key;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(_stillLayer, 0, 0);
  drawOn(ctx, _artScale);
  held.forEach(id => atFurniture(id, () => put(sticker('held-' + id, [0, 0, 1800, 1980], () => drawStillThing(id), _roomVersion))));

  const t = Date.now() / 1000 % 1e5, party = isCelebrating(), asleep = !party && isHibernating(), mood = party ? 'happy' : S.mood;
  const active = S.books.find(b => b.id === S.activeBookId && !b.done);
  if (_here === 'living' && getSkyForHour(now.getHours() + now.getMinutes() / 60).showStars) STARS.forEach(([dx, dy], i) => {
    const r = 9 + Math.sin(t * 2 + i * 1.9) * 4, [sx, sy] = shiftOf('window'), x = (RL.win.x + sx) * 10 + dx, y = (RL.win.y + sy) * 10 + dy;
    if (inFrontOfWindow(x / 10, y / 10)) return;
    stroke([[x - r, y], [x + r, y]], '#fff6c8', 4.5); stroke([[x, y - r], [x, y + r]], '#fff6c8', 4.5);
  });
  if (_here === 'gallery') { standingDecor().map(o => ({ ...o, feet: o.feet + shiftOf(o.id)[1] })).sort((a, b) => a.feet - b.feet).forEach(o => atFurniture(o.id, o.draw)); return; }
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
      const book = active && !isHibernating(), dropped = mood === 'withering';
      if (book && !dropped) drawHeldBook(active, mood, t);
      if (asleep) drawHibernatingSign(t); else drawWorm(mood, t, { party });
      if (book && dropped) drawHeldBook(active, mood, t);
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
    put(sticker('cake', [-100, -200, 200, 215], () => {
      shape(boxy(-78, -84, 156, 86, 30), '#ffd9a0'); shape(poly([[-82, -92], [82, -92], [82, -52], [50, -38], [24, -56], [-4, -36], [-34, -56], [-58, -38], [-82, -54]], 22), '#ff9ab4', { w: 7 });
      line([[0, -94], [1, -140]], '#6cc4e8', 13); shape(oval(1, -162, 11, 19), '#ffb83e', { w: 5 });
    }), x, y);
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
    shape(poly([[-520, -92], [520, -108], [528, 100], [-512, 110]], 60), '#fff3c4', { ink: '#c0392b', w: 13, gap: 24, strong: 0.5 });
    write('Book done!', 0, -26, 98, '#e0403a'); writeFit(_celebration.title, 0, 58, 70, 940, '#3f7a34');
  }, _celebration.title), 900, 400, { turn: Math.sin(Date.now() / 500) * 0.015 });
}
