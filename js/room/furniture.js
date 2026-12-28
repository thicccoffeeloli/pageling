/* ══════════════════════════════════════════════
   FURNITURE — what can be moved around the room, and how far it has been moved.
   Things are drawn where layout.js puts them, then shifted. The shifts are saved in S.look.spots (art pixels).
   The dragging itself is in room/arrange.js.
   Depends on: room/layout, room/looks, pixel/pet (PET_SPOTS)
══════════════════════════════════════════════ */

// area = the space it takes up: x, y, w, h. floor: stands on the floor. over = how far it may hang past the sides.
const FURNITURE = {
  window:  { name: 'window',         area: [45, 37, 88, 75] },
  done:    { name: 'Finished shelf', area: [5, 18, 33, 95] },
  reading: { name: 'Reading shelf',  area: [126, 79, 50, 75] },
  ledge:   { name: 'sheep',          area: [43, 20, 41, 25] },
  log:     { name: 'log',            area: [132, 20, 22, 23] },
  stats:   { name: 'stats board',    area: [152, 21, 26, 23] },
  due:     { name: 'calendar',       area: [139, 46, 32, 33] },
  flame:   { name: 'flame',          area: [121, 105, 15, 18] },
  gauge:   { name: 'mood dial',      area: [4, 121, 36, 22] },
  rug:     { name: 'rug',            area: [5, 160, 173, 35], floor: true, over: 60 },
  bed:     { name: 'pet bed',        area: [142, 158, 34, 15], floor: true },
  table:   { name: 'table',          area: [6, 142, 30, 37], floor: true },
  sofa:    { name: 'sofa',           area: [37, 104, 97, 77], floor: true },
  bowl:    { name: 'food bowl',      area: [143, 174, 16, 14], floor: true },
  bottle:  { name: 'water bottle',   area: [127, 163, 18, 23], floor: true },
};
const WALL_TOP = 15, WALL_BOTTOM = 157, FLOOR_FRONT = 196;

// Keep a thing in the room: wall things on the wall, floor things with their feet on the floor.
function keepInRoom(id, [dx, dy]) {
  const { area: [x, y, w, h], floor, over = 0 } = FURNITURE[id], between = (v, lo, hi) => Math.round(Math.min(hi, Math.max(lo, v)) * 10) / 10;
  const top = id === 'rug' ? WALL_BOTTOM : WALL_TOP, lowest = floor ? FLOOR_FRONT : WALL_BOTTOM, highestFeet = floor ? 166 : 0;
  return [between(dx, 1 - x - over, PW - 1 - x - w + over), between(dy, Math.max(top - y, highestFeet - y - h), lowest - y - h)];
}

let _drag = null;                             // while something is being dragged: { id, at: [dx, dy] }
function shiftOf(id) {
  if (_drag && _drag.id === id) return _drag.at;
  const s = (look().spots || {})[id];
  return Array.isArray(s) && s.length === 2 && s.every(Number.isFinite) ? keepInRoom(id, s) : [0, 0];
}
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
    const [dx, dy] = shiftOf(id), x = _petHome[spot].x + dx, y = Math.min(spot === 'couchIn' ? 197 : 999, _petHome[spot].y + dy);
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
