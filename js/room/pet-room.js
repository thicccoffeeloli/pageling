/* Where the pet can go in the new room (loaded right after pet.js). Her behaviour is all in pet.js. */
Object.assign(PET_AREA, { minX: 14, maxX: 166, minY: 184, maxY: 194 });
Object.assign(PET_SPOTS.couchIn, { x: 111, y: 186 });
Object.assign(PET_SPOTS.couch,   { x: 111, y: 160 });
Object.assign(PET_SPOTS.water, { x: 151.5, y: 191, face: -1 });      // the spout points right, so she drinks from the right, in front of her bowl
