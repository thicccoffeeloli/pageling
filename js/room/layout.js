/* ══════════════════════════════════════════════
   ROOM LAYOUT — where everything stands in the new room, in art pixels (the scene is 180 x 198).
   Loaded between pet-things.js and pet.js, because the pet works out her spots from PET_THINGS.
══════════════════════════════════════════════ */

const RL = {
  done:    { x: 7.5,   y: 26.2, w: 34.5, h: 85.5 },      // FINISHED bookcase
  reading: { x: 135.8, y: 94.8, w: 40.8, h: 59.8 },      // READING bookcase
  add:     { x: 133.5, y: 78.6, w: 12.1, h: 17 },        // the little + book
  ledge:   { x: 42.5,  y: 36.2, w: 41.8 },               // plank the sheep sleeps on
  win:     { x: 89.5,  y: 78.4, r: 28 },
  log:     { x: 133.9, y: 21.7, w: 18.4, h: 20.6 },
  stats:   { x: 152.5, y: 20.7, w: 25,   h: 23.3 },
  due:     { x: 138.7, y: 45.6, w: 31.8, h: 32.9 },
  flame:   { x: 121.4, y: 108.1, w: 13.4, h: 19.4 },
  gauge:   { x: 22.4,  y: 140.2, r: 17.4 },              // where the mood needle turns
  mug:     { x: 21.5,  y: 156.4 },                       // middle of its bottom
};

Object.assign(PET_THINGS.bed,    { x: 158.5, y: 160 });
Object.assign(PET_THINGS.bowl,   { x: 149, baseY: 187.4 });
Object.assign(PET_THINGS.bottle, { x: 149, y: 163 });
