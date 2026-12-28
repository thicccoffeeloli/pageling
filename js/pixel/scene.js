/* ══════════════════════════════════════════════
   SCENE ORCHESTRATOR — layout numbers + the order things are drawn in (later = on top)
   Depends on: all other pixel/* files (incl. celebration, pet, pet-things), state (S), quota (isHibernating)
══════════════════════════════════════════════ */

// Shared positions. Change a number here and every piece that uses it moves together.
function sceneLayout(W, H) {
  const capH = 20;
  return {
    W, H, capH,
    winX: 95, winY: capH + 18, winR: 18,         // round window
    shX: 16, shY: capH + 12, shW: 28, shH: 58,   // reading bookshelf (left wall)
    doneX: 113, doneY: 68, doneW: 26, doneH: 26, // finished-books bookcase (between sofa and dresser)
    sfX: 34, sfY: H - 52, sfW: 72, sfH: 20,      // sofa
    wormX: 62, wormY: H - 52 - 10,               // Pageling (sits on the sofa)
  };
}

// Animation frame counter
let _frame = 0;

function renderScene() {
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  canvas.width  = PW * PX;
  canvas.height = PH * PX;
  const W = PW, H = PH;
  ctx.imageSmoothingEnabled = false;
  initBuf(ctx, W, H);
  ctx.clearRect(0,0,canvas.width,canvas.height);

  _frame++;
  drawPixelScene(W, H, S.mood, S.activeBookId, _frame);
}

function drawPixelScene(W, H, mood, activeBookId, frame) {
  const L = sceneLayout(W, H);

  // Time of day (read from system clock)
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  const sky = getSkyForHour(hour);

  // Celebrating? (worm gets a hat + hops, cake on the table, confetti + banner drawn last)
  const party = isCelebrating();
  const shownMood = party ? 'happy' : mood;
  // Nothing to read for at all (isHibernating(), quota.js) and not busy celebrating -> she's asleep.
  const hibernating = !party && isHibernating();

  // Book lists + hover regions — reset every frame, filled in by the two shelf draws
  // The active book is in the worm's hands, so it is NOT on the shelf. No active book = no book.
  const bkActive = S.books.find(b => b.id === activeBookId && !b.done);
  const readingBooks = S.books.filter(b => !b.done && b !== bkActive);
  const finishedBooks = S.books.filter(b => b.done);
  _bookHitRegions = [];

  updatePet();                                   // move the pet (time-based)

  // ── Draw order matters: later calls paint over earlier ones ──
  drawRoomShell(L);
  drawWindow(L, frame, sky);
  drawSillPlants(L);
  drawPosters(L);
  drawWallFrames(L);
  drawWallCalendar(L);
  drawDoneShelf(L, finishedBooks);
  drawReadingShelf(L, readingBooks);
  drawHangingPlants(L);
  drawLantern(L, frame);
  drawCandles(L, frame);
  drawRug(L);
  drawPetBed();
  drawSofa(L);
  // Things standing on the floor are drawn back-to-front (lower on screen = closer = drawn later),
  // so the pet walks behind or in front of the table, bowl and bottle correctly.
  [
    { y: 114,                          draw: () => drawCoffeeTable(L, frame, party) },
    { y: PET_THINGS.bowl.baseY,        draw: drawPetBowl },
    { y: PET_THINGS.bottle.y + 21,     draw: drawPetBottle },
    { y: _pet.y,                       draw: () => drawPet(party) },
  ].sort((a, b) => a.y - b.y).forEach(thing => thing.draw());
  drawFloorPlant(L);
  drawDresser(L, frame);

  // Worm drawn LAST so nothing paints over her
  const hop = party ? -Math.round(Math.abs(Math.sin(frame * 0.2)) * 3) : 0;
  const wX = L.wormX, wY = L.wormY + hop;
  if (hibernating) drawWormHibernating(wX, wY, frame);
  else drawWormPixel(wX, wY, shownMood, frame, party);

  // ── BOOK in worm's hands (she's asleep, not reading, while hibernating)
  if (bkActive && !hibernating) drawPixelBook(wX-16, wY+9, bkActive, shownMood, frame);

  drawCelebration(frame);   // confetti + banner, on top of everything
}
