/* ══════════════════════════════════════════════
   FURNITURE — what can be moved around the room, and how far it has been moved.
   Things are drawn where layout.js puts them, then shifted. The shifts are saved in S.look.spots (art pixels).
   The dragging itself is in room/arrange.js.
   Depends on: room/layout, room/looks, pixel/pet (PET_SPOTS)
══════════════════════════════════════════════ */

// area = the space it takes up: x, y, w, h. floor: stands on the floor. over = how far it may hang past the sides.
const FURNITURE = {
  window:  { name: 'window',         area: [46, 43, 90, 71] },
  done:    { name: 'Finished shelf', area: [5.5, 18, 37, 94] },
  reading: { name: 'Reading shelf',  area: [135.4, 86, 41.4, 68.8] },
  add:     { name: 'add book button', area: [133.4, 78.5, 12.3, 17.2], on: 'reading' },
  ledge:   { name: 'sheep',          area: [42.5, 28.9, 42, 13] },
  log:     { name: 'log',            area: [133.9, 21.7, 18.4, 20.6] },
  stats:   { name: 'stats board',    area: [152.5, 20.7, 25, 23.3] },
  due:     { name: 'calendar',       area: [138.7, 45.6, 31.8, 32.9] },
  flame:   { name: 'flame',          area: [121.4, 108.1, 13.4, 19.4] },
  gauge:   { name: 'mood dial',      area: [4.8, 123, 35.4, 19.4] },
  rug:     { name: 'rug',            area: [5, 160, 173, 35], floor: true, over: 60 },
  bed:     { name: 'pet bed',        area: [137, 150.8, 42, 22.7], floor: true },
  table:   { name: 'table',          area: [7.5, 143.8, 28, 37.8], floor: true },
  sofa:    { name: 'sofa',           area: [37, 95.5, 97, 85.5], floor: true },
  bowl:    { name: 'food bowl',      area: [146.3, 173.9, 17, 13.5], floor: true },
  bottle:  { name: 'water bottle',   area: [128.6, 157, 16.1, 30.3], floor: true },
};
// Small things that can go anywhere: on the furniture, the sill, a shelf or the floor. on = where they start.
const smallThing = (art, name, on) => ({ name, art, on, loose: true, area: ART_LAYERS[art].map(v => v / 10) });
Object.assign(FURNITURE, {
  cushionBlue:  smallThing('cushion-blue', 'blue cushion', 'sofa'),
  cushionHeart: smallThing('cushion-heart', 'heart cushion', 'sofa'),
  cushionStar:  smallThing('cushion-star', 'star cushion', 'sofa'),
  plantAloe:    smallThing('plant-aloe', 'aloe plant', 'window'),
  plantCactus:  smallThing('plant-cactus', 'cactus', 'window'),
  plantVase:    smallThing('plant-vase', 'leafy vase', 'window'),
  plantTrough:  smallThing('plant-trough', 'plant box', 'window'),
});
const WALL_TOP = 15, WALL_BOTTOM = 157, FLOOR_FRONT = 196;

// Keep a thing in the room: wall things on the wall, floor things with their feet on the floor.
function keepInRoom(id, [dx, dy]) {
  const { area: [x, y, w, h], floor, loose, over = 0 } = FURNITURE[id], between = (v, lo, hi) => Math.round(Math.min(hi, Math.max(lo, v)) * 10) / 10;
  const top = id === 'rug' ? WALL_BOTTOM : WALL_TOP, lowest = floor || loose ? FLOOR_FRONT : WALL_BOTTOM, highestFeet = floor ? 166 : 0;
  return [between(dx, 1 - x - over, PW - 1 - x - w + over), between(dy, Math.max(top - y, highestFeet - y - h), lowest - y - h)];
}

let _drag = null;                             // while something is being dragged: { id, at: [dx, dy], from: [dx, dy], riders }
function savedShift(id) {
  const s = (look().spots || {})[id];
  return Array.isArray(s) && s.length === 2 && s.every(Number.isFinite) ? keepInRoom(id, s) : null;
}
function shiftOf(id) {
  if (_drag && _drag.id === id) return _drag.at;
  const own = savedShift(id), { on, home } = FURNITURE[id];
  if (!own && home && roomOf(id) === 'living') return keepInRoom(id, home);
  if (!own) return on ? keepInRoom(id, shiftOf(on)) : [0, 0];               // never moved: stays with what it started on
  if (_drag && _drag.riders.includes(id)) return keepInRoom(id, [0, 1].map(k => own[k] + _drag.at[k] - _drag.from[k]));
  return own;
}

// What is this small thing sitting on? (the parts of the furniture that things can sit on: x, y, w, h)
const SEATS = { sofa: [37, 118, 97, 60], table: [7.5, 149, 28, 14], bed: [137, 155, 42, 17], ledge: [42.5, 28, 42, 14] };
function seatOf(id) {
  const [x, y, w, h] = areaOf(id), px = x + w / 2, py = y + h - 1;
  return [...Object.keys(SEATS), 'window', 'reading', 'done'].find(s => {
    const [sx, sy, sw, sh] = SEATS[s] || FURNITURE[s].area, [dx, dy] = shiftOf(s);
    return px >= sx + dx && px <= sx + dx + sw && py >= sy + dy && py <= sy + dy + sh;
  });
}
// Small things you placed yourself get carried along when you move what they sit on.
const ridersOf = id => Object.keys(FURNITURE).filter(k => FURNITURE[k].loose && savedShift(k) && seatOf(k) === id);
function areaOf(id) { const [x, y, w, h] = FURNITURE[id].area, [dx, dy] = shiftOf(id); return [x + dx, y + dy, w, h]; }
// Draw something wherever its furniture has been moved to.
function atFurniture(id, draw) {
  const [dx, dy] = shiftOf(id);
  _g.save(); _g.translate(dx * 10, dy * 10); draw(); _g.restore();
}

/* ── THE PET ── she has to find her things where you put them */
const _petHome = JSON.parse(JSON.stringify(PET_SPOTS));
const PET_USES = { food: 'bowl', water: 'bottle', bed: 'bed', couch: 'sofa', couchIn: 'sofa' };
function placePetSpots() {
  let moved = false;
  for (const [spot, id] of Object.entries(PET_USES)) {
    const [dx, dy] = shiftOf(id), x = _petHome[spot].x + dx, y = Math.min(['couchIn', 'water'].includes(spot) ? 197 : 999, _petHome[spot].y + dy);
    if (PET_SPOTS[spot].x !== x || PET_SPOTS[spot].y !== y) moved = true;
    Object.assign(PET_SPOTS[spot], { x, y });
  }
  if (!moved || !_pet) return;
  const using = { eat: 'food', drink: 'water', sleep: 'bed', couch: 'couch' }[_pet.mode];
  if (using) Object.assign(_pet, PET_SPOTS[using]);                        // carried along with it
  else if (_pet.mode !== 'wait') {                                          // on her way somewhere: stop and think again
    if (_pet.hop) Object.assign(_pet, PET_SPOTS.couchIn, { hop: null, lift: 0 });
    Object.assign(_pet, { mode: 'wait', timer: 1 });
  }
}
