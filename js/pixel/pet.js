/* ══════════════════════════════════════════════
   PET — the little chinchilla. She has a day of her own: wandering the floor, eating her greens,
   having a drink, sleeping in her bed, and hopping up onto the sofa to sit or nap.
   Every time you open the app she starts somewhere random (maybe fast asleep).
   Her look = the old sofa plushie, now with feet, a tail, a shadow, and a sleeping pose.
   Depends on: pixel/engine, config/palette, pixel/pet-things. Called from pixel/scene.js.
══════════════════════════════════════════════ */

const PET_AREA = { minX: 24, maxX: 130, minY: 100, maxY: 124 };   // where she wanders (her FEET, art pixels)

// Where she stands to do things. (Derived from where the bed / bowl / bottle are in pet-things.js.)
const PET_SPOTS = {
  food:    { x: PET_THINGS.bowl.x + 6,    y: PET_THINGS.bowl.baseY - 1 },   // behind the bowl, nibbling over the rim
  water:   { x: PET_THINGS.bottle.x + 1,  y: PET_THINGS.bottle.y + 22 },    // beside the spout
  bed:     { x: PET_THINGS.bed.x, y: PET_THINGS.bed.y + 2 },                         // nestled into the cushion
  couchIn: { x: 94, y: 100 },                                               // on the floor in front of the sofa, where she jumps up
  couch:   { x: 95, y: 78 },                                                // on the sofa, at the back of the seat (where the plushie used to sit)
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

function drawPet(party) {
  const s = _pet, now = Date.now();
  const fx = Math.round(s.x), fy = Math.round(s.y);

  // asleep (in her bed, or napping on the sofa)
  if (s.mode === 'sleep' || (s.mode === 'couch' && s.nap === 'sleep')) { drawPetSleeping(fx, fy, now); return; }

  const walking = s.mode === 'walk';
  const hopHz = s.speed > 20 ? 20 : 12;                                // zooming = quicker hops
  let bounce = 0, sink = 0;
  if (party)                   bounce = Math.round(Math.abs(Math.sin(now / 1000 * 9)) * 3);
  else if (walking)            bounce = Math.round(Math.abs(Math.sin(s.t * hopHz)) * 2);
  else if (s.mode === 'drink') bounce = 1;                                              // up on tiptoe
  else if (s.mode === 'eat')   sink = 2 + Math.floor(s.t * 3) % 2;                      // munching: dips towards the bowl

  const bpX = fx - 5;
  const bpY = fy - 13 - bounce - Math.round(s.lift) + sink;
  const f = s.face;                                                    // -1 = facing left, 1 = right, 0 = facing us

  rect(bpX, fy - 1, 10, 2, C.shadow);                                  // shadow stays on the ground when she hops

  // tail, on the side she's facing away from
  rect(f > 0 ? bpX - 3 : bpX + 10, bpY + 9, 3, 3, C.brown);
  // feet (they shuffle while she walks)
  const stepping = walking && Math.sin(s.t * hopHz) > 0;
  rect(bpX + (stepping ? 2 : 1), bpY + 12, 3, 1, C.brown);
  rect(bpX + (stepping ? 5 : 6), bpY + 12, 3, 1, C.brown);
  // body + belly
  rect(bpX, bpY+4, 10, 8, C.brown); rect(bpX+1, bpY+5, 8, 6, C.brownLt);
  // head
  rect(bpX+1, bpY, 8, 6, C.brown); rect(bpX+2, bpY+1, 6, 4, C.brownLt);
  // ears
  rect(bpX+1, bpY-2, 3, 3, C.brown); p(bpX+2, bpY-1, C.brownLt);
  rect(bpX+6, bpY-2, 3, 3, C.brown); p(bpX+7, bpY-1, C.brownLt);
  // face: tiny dot eyes + nose + smile, shifted a pixel the way she's facing; eyes close for a moment now and then
  const eye = (now % 4200) < 130 ? C.brown : C.black;
  p(bpX+3+f, bpY+2, eye); p(bpX+6+f, bpY+2, eye);
  p(bpX+4+f, bpY+4, C.black); p(bpX+5+f, bpY+4, C.black);              // nose
  p(bpX+4+f, bpY+5, C.black);                                          // smile
  // little paws at the sides
  rect(bpX-2, bpY+5, 3, 4, C.brown); rect(bpX+9, bpY+5, 3, 4, C.brown);
}

// Curled up asleep: a round fluffy ball with her head tucked in at the front, a tail bump behind,
// closed eyes, a gentle breathing motion, and little z's drifting up. (fx, fy) = her feet, as when standing.
function drawPetSleeping(fx, fy, now) {
  const breathe = Math.floor(now / 900) % 2;                      // she puffs up a touch every ~0.9 s
  const ry = 5 + breathe * 0.6;
  const cy = Math.round(fy - 1 - ry);                             // body's centre; its bottom stays on the ground
  const brownHi = lerpCol(C.brown, '#ffffff', 0.2);
  const brownLo = lerpCol(C.brown, '#000000', 0.25);

  rect(fx - 7, fy - 1, 14, 2, C.shadow);                          // shadow
  fillEllipse(fx - 6, cy + 2, 2.5, 2, C.brown);                   // tail bump at the back
  fillEllipse(fx, cy, 7, ry, C.brown);                            // the round body
  fillEllipse(fx - 2, cy - 2, 3, 1.6, brownHi);                   // a highlight on top, so it looks puffy
  rect(fx - 5, fy - 1, 10, 1, brownLo);                           // shaded underside

  const hx = fx + 3, hy = cy + 2;                                 // head, tucked in at the front
  rect(hx - 3, hy - 5, 2, 3, C.brown); p(hx - 3, hy - 4, C.brownLt);      // ears
  rect(hx + 1, hy - 5, 2, 3, C.brown); p(hx + 2, hy - 4, C.brownLt);
  fillEllipse(hx, hy, 4, 3.5, C.brown);
  fillEllipse(hx, hy + 1, 3, 2.5, C.brownLt);                     // face
  p(hx - 2, hy, '#4a2c10'); p(hx + 2, hy, '#4a2c10');             // closed eyes
  p(hx, hy + 1, C.black);                                         // nose

  // z z
  for (let k = 0; k < 2; k++) {
    const ph = ((now / 1000) / 2.2 + k * 0.5) % 1;
    _buf.globalAlpha = 1 - ph;
    ptext(hx + 2 + Math.round(ph * 5), hy - 9 - Math.round(ph * 7), 'z', '#dfe8ff');
    _buf.globalAlpha = 1;
  }
}
