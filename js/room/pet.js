/* ══════════════════════════════════════════════
   PET — the little chinchilla. She has a day of her own: wandering the floor, eating her greens,
   having a drink, sleeping in her bed, and hopping up onto the sofa to sit or nap.
   Every time you open the app she starts somewhere random (maybe fast asleep).
   While the worm hibernates she's away, with someone who can look after her (room/scene.js).
   How she looks is in room/draw-pet.js. When her things are moved, room/furniture.js moves her spots along.
══════════════════════════════════════════════ */

// In art pixels (the room is 180 x 198), for her FEET.
const PET_AREA = { minX: 14, maxX: 166, minY: 184, maxY: 194 };          // where she wanders
const PET_SPOTS = {                                                      // where she stands to do things
  food:    { x: 155,   y: 186.4 },                                       // behind the bowl, nibbling over the rim
  water:   { x: 151.5, y: 191, face: -1 },                               // the spout points right, so she drinks from the right, in front of her bowl
  bed:     { x: 158.5, y: 162 },                                         // nestled into the cushion
  couchIn: { x: 111,   y: 186 },                                         // on the floor in front of the sofa, where she jumps up
  couch:   { x: 111,   y: 160 },                                         // on the sofa, at the back of the seat
};

let _pet = null;
const randBetween = (a, b) => a + Math.random() * (b - a);

function petNew(x, y) {
  return {
    x, y, tx: x, ty: y,          // where she is / where she's heading
    mode: 'wait',                // wait | walk | eat | drink | sleep | hopUp | couch | hopDown
    goal: 'wander',
    timer: randBetween(0.5, 3),  // seconds left in the current wait / activity
    speed: 14,                   // art pixels per second when walking
    face: Math.random() < 0.5 ? -1 : 1,
    nap: 'sit',                  // on the sofa she either sits or sleeps
    hop: null, lift: 0,          // progress + height of a jump
    t: 0,                        // her own clock (drives the hop bounce)
    last: Date.now(),
  };
}

// Put her at a random place doing something (called the first time the room is drawn = each time you open the app).
function petInit() {
  _pet = petNew(randBetween(PET_AREA.minX, PET_AREA.maxX), randBetween(PET_AREA.minY, PET_AREA.maxY));
  const s = _pet, r = Math.random();
  const place = (spot, mode, lo, hi) => Object.assign(s, { x: spot.x, y: spot.y, tx: spot.x, ty: spot.y, mode, timer: randBetween(lo, hi) });
  if (r < 0.15)      place(PET_SPOTS.bed, 'sleep', 8, 20);                                  // asleep in her bed
  else if (r < 0.35) { place(PET_SPOTS.couch, 'couch', 6, 16); s.nap = Math.random() < 0.5 ? 'sleep' : 'sit'; }   // on the sofa
  else if (r < 0.43) { place(PET_SPOTS.food, 'eat', 5, 9); s.face = 0; }
  else if (r < 0.50) { place(PET_SPOTS.water, 'drink', 5, 9); s.face = PET_SPOTS.water.face || 1; }
  // otherwise: somewhere on the floor
}

// Decide what to do next and set off.
function petPickGoal() {
  const s = _pet, r = Math.random();
  s.goal = r < 0.34 ? 'wander' : r < 0.47 ? 'food' : r < 0.64 ? 'water' : r < 0.78 ? 'bed' : 'couch';
  let target;
  if (s.goal === 'wander') {
    do { target = { x: randBetween(PET_AREA.minX, PET_AREA.maxX), y: randBetween(PET_AREA.minY, PET_AREA.maxY) }; }
    while (Math.hypot(target.x - s.x, target.y - s.y) < 15);                               // a proper trip, not a shuffle
  } else {
    target = s.goal === 'couch' ? PET_SPOTS.couchIn : PET_SPOTS[s.goal];
  }
  s.tx = target.x; s.ty = target.y;
  s.speed = Math.random() < 0.2 ? 36 : 14;                                                 // now and then she zooms
  if (Math.hypot(s.tx - s.x, s.ty - s.y) < 1.5) petArrive(); else s.mode = 'walk';
}

// She's reached where she was going: start the activity.
function petArrive() {
  const s = _pet;
  s.x = s.tx; s.y = s.ty;
  if (s.goal === 'food')       { s.mode = 'eat';   s.timer = randBetween(5, 9);   s.face = 0; }
  else if (s.goal === 'water') { s.mode = 'drink'; s.timer = randBetween(5, 9);   s.face = PET_SPOTS.water.face || 1; }
  else if (s.goal === 'bed')   { s.mode = 'sleep'; s.timer = randBetween(8, 20); }
  else if (s.goal === 'couch') petStartHop(PET_SPOTS.couchIn, PET_SPOTS.couch, 'hopUp');
  else                         { s.mode = 'wait';  s.timer = randBetween(1.5, 5); }
}

function petStartHop(from, to, mode) {
  _pet.hop = { from, to, u: 0 };
  _pet.mode = mode;
  _pet.face = 0;
}

function petWalk(dt) {
  const s = _pet;
  const dx = s.tx - s.x, dy = s.ty - s.y, dist = Math.hypot(dx, dy), step = s.speed * dt;
  if (dist <= step) { petArrive(); return; }
  s.x += dx / dist * step;
  s.y += dy / dist * step;
  if (Math.abs(dx) > 1) s.face = dx > 0 ? 1 : -1;
}

function petHop(dt) {
  const s = _pet, h = s.hop;
  h.u = Math.min(1, h.u + dt / 0.8);                                   // a jump takes 0.8 s
  s.x = h.from.x + (h.to.x - h.from.x) * h.u;
  s.y = h.from.y + (h.to.y - h.from.y) * h.u;
  s.lift = Math.sin(Math.PI * h.u) * (6 + Math.abs(h.to.y - h.from.y) * 0.25);   // up and over (higher for the sofa)
  if (h.u < 1) return;
  s.lift = 0; s.hop = null;
  if (s.mode === 'hopUp') {                                            // landed on the sofa: sit or nap a while
    s.mode = 'couch';
    s.nap = Math.random() < 0.5 ? 'sleep' : 'sit';
    s.timer = s.nap === 'sleep' ? randBetween(10, 22) : randBetween(5, 12);
    s.face = Math.random() < 0.5 ? -1 : 1;
  } else {                                                             // landed back on the floor
    s.mode = 'wait'; s.timer = randBetween(1, 3);
    s.face = Math.random() < 0.5 ? -1 : 1;
  }
}

// Advance her day. Time-based, so it doesn't depend on the frame rate.
function updatePet() {
  if (!_pet) petInit();
  const s = _pet, now = Date.now();
  const dt = Math.min(0.1, (now - s.last) / 1000);                     // (capped, so a background tab doesn't teleport her)
  s.last = now;
  s.t += dt;

  switch (s.mode) {
    case 'wait':
      if ((s.timer -= dt) <= 0) petPickGoal();
      break;
    case 'walk':
      petWalk(dt);
      break;
    case 'eat': case 'drink': case 'sleep':
      if ((s.timer -= dt) <= 0) { s.mode = 'wait'; s.timer = randBetween(1, 3); s.face = Math.random() < 0.5 ? -1 : 1; }
      break;
    case 'couch':
      if ((s.timer -= dt) <= 0) petStartHop(PET_SPOTS.couch, PET_SPOTS.couchIn, 'hopDown');
      break;
    case 'hopUp': case 'hopDown':
      petHop(dt);
      break;
  }
}
