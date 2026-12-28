/* ══════════════════════════════════════════════
   ROOM LAYOUT — where everything stands in the new room, in art pixels (the scene is 180 x 198).
   Loaded between pet-things.js and pet.js, because the pet works out her spots from PET_THINGS.
══════════════════════════════════════════════ */

const RL = {
  floorY: 156,
  done:    { x: 5,   y: 27, w: 33, h: 86, rows: 5 },     // FINISHED bookcase
  reading: { x: 138, y: 96, w: 38, h: 58, rows: 3 },     // READING bookcase
  add:     { x: 135, y: 88 },                            // centre of the round + button
  ledge:   { x: 43,  y: 37, w: 41 },                     // little shelf the sheep sleeps on
  win:     { x: 89.1, y: 78.4, r: 28 },
  log:     { x: 134, y: 23, w: 17, h: 19 },
  stats:   { x: 154, y: 26, w: 22, h: 17 },
  due:     { x: 141, y: 49, w: 28, h: 29 },
  flame:   { x: 122, y: 107 },
  gauge:   { x: 22,  y: 140, r: 17 },                    // centre of the mood dial's flat edge
  table:   { x: 6,   y: 155, w: 30 },
  sofa:    { x: 40,  y: 123, w: 88 },
  worm:    { x: 76,  y: 128 },                           // centre of her head
  book:    { x: 45,  y: 138, w: 25, h: 28 },
};

Object.assign(PET_THINGS.bed,    { x: 159, y: 166 });
Object.assign(PET_THINGS.bowl,   { x: 145, baseY: 187 });
Object.assign(PET_THINGS.bottle, { x: 126, y: 164 });
