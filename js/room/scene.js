/* ══════════════════════════════════════════════
   ROOM SCENE — puts the new room together every frame.
   The still parts are kept on a hidden layer, so a phone only has to repaint the moving ones.
   Depends on: everything in pixel/ and room/ above it. Provides renderScene(), which ui.js and main.js call.
══════════════════════════════════════════════ */

let _bookHitRegions = [];                     // moon.js adds to this; the room uses real buttons instead (room/ui.js)
let _stillLayer = null, _stillKey = '';
let _roomVersion = 0;                         // bumped by render(): "something changed, repaint the still layer"

const ROOM_STARS = [[6, -18], [14, -10], [-20, -4], [20, -3], [8, -8], [-4, -21], [-6, 5], [12, 5], [-16, 6], [19, 7]];

function renderScene() {
  const canvas = document.getElementById('scene');
  if (canvas.width !== PW * PX) { canvas.width = PW * PX; canvas.height = PH * PX; }
  const now = new Date(), key = _roomVersion + '|' + localDate(now) + now.getHours() + ':' + now.getMinutes();
  if (!_stillLayer || key !== _stillKey) {
    _stillLayer = _stillLayer || document.createElement('canvas');
    _stillLayer.width = PW * PX; _stillLayer.height = PH * PX;
    _bookHitRegions = [];
    initBuf(_stillLayer.getContext('2d'), PW, PH);
    drawStillRoom();
    _stillKey = key;
  }
  const ctx = canvas.getContext('2d');
  ctx.drawImage(_stillLayer, 0, 0);
  initBuf(ctx, PW, PH);

  const frame = Math.floor(Date.now() / 16.7) % 1e7;       // by the clock, so she moves at one speed on every screen
  const party = isCelebrating(), asleep = !party && isHibernating(), mood = party ? 'happy' : S.mood;
  const active = S.books.find(b => b.id === S.activeBookId && !b.done);

  if (getSkyForHour(now.getHours() + now.getMinutes() / 60).showStars)
    ROOM_STARS.forEach(([dx, dy], i) => { if (Math.sin(frame * 0.05 + i * 1.3) > -0.2) p(RL.win.x + dx, RL.win.y + dy, C.star); });
  drawSheep();
  drawGaugeNeedle(mood, frame);
  drawTea(frame, party);

  updatePet();
  const petOnSofa = _pet.mode === 'couch' || _pet.mode === 'hopUp' || _pet.mode === 'hopDown';
  if (petOnSofa) outlined(() => drawPet(party));
  drawRoomWorm(mood, frame, { party, asleep });
  if (active && !asleep) drawRoomBook(active, mood);
  [
    { y: PET_THINGS.bowl.baseY,    draw: () => outlined(drawPetBowl) },
    { y: PET_THINGS.bottle.y + 21, draw: () => outlined(drawPetBottle) },
    ...(petOnSofa ? [] : [{ y: _pet.y, draw: () => outlined(() => drawPet(party)) }]),
  ].sort((a, b) => a.y - b.y).forEach(t => t.draw());
  drawCelebration(frame);
}
