/* ══════════════════════════════════════════════
   DRAW PET — the hand-drawn chinchilla, sheep, bowl and water bottle.
   How she behaves is in room/pet.js. Depends on: room/crayon, room/art-layers, room/pet, room/draw-worm (drawZs)
══════════════════════════════════════════════ */

// Two drawings (sitting, asleep), both with their feet at (0, 0). Walking is the sitting one waddling along
// in little hops, eating is the sitting one bobbing down to the bowl,
// and drinking is the sitting one leaning over to the spout, lapping.
function drawPetNow(party, t) {
  const s = _pet, x = s.x * 10, y = s.y * 10, walking = s.mode === 'walk', left = s.face < 0;
  const inBed = s.mode === 'sleep' ? 34 : 0;                       // sunk into the cushion
  if (s.mode === 'sleep' || (s.mode === 'couch' && s.nap === 'sleep')) {
    shadow(x, y + inBed - 4, 88, 13);
    put(artLayer('pet-asleep'), x, y + inBed, { sy: 1 + Math.sin(t * 2) * 0.025 });       // breathing
    drawZs(x - 40, y + inBed - 150, 2.4, 44);
    return;
  }
  const quick = s.speed > 20 ? 20 : 12, wave = Math.sin(s.t * quick), bob = s.mode === 'eat' ? Math.abs(Math.sin(s.t * 6)) : 0;
  const lap = s.mode === 'drink' && !party ? 1 : 0;                 // leaning towards the spout, with quick little nods
  const hop = party ? Math.abs(Math.sin(t * 9)) * 28 : walking ? Math.abs(wave) * 14 : 0;
  shadow(x, y - 2, 66, 12);
  put(artLayer('pet-sit'), x, y - s.lift * 10 - hop, {
    turn: walking ? wave * 0.07 : lap * (left ? -1 : 1) * (0.2 + Math.max(0, Math.sin(s.t * 9)) * 0.07),
    sx: (left ? -1 : 1) * (1 + bob * 0.03),
    sy: 1 - bob * 0.08 + Math.sin(t * 2.4) * 0.012,
  });
}

// Her lettuce runs out when Pageling is starving, and the water when she's withering.
const wellFed = min => isHibernating() || ['withering', 'starving', 'hungry', 'happy'].indexOf(S.mood) >= min;
function drawBowl() { put(artLayer('pet-bowl')); if (wellFed(2)) put(artLayer('pet-lettuce')); }
function drawBottle() {
  if (wellFed(1)) put(artLayer('pet-water'));
  if (wellFed(1) && _pet && _pet.mode === 'drink') for (let k = 0; k < 3; k++) {      // bubbles rise in the bottle while she drinks
    const up = (_pet.t * 0.8 + k / 3) % 1;
    _g.beginPath(); _g.arc(1376 + Math.sin(up * 9 + k * 2) * 12, 1738 - up * 95, 5 + k, 0, 7);
    _g.fillStyle = '#ffffffd0'; _g.fill(); _g.lineWidth = 3; _g.strokeStyle = '#5f8fd0'; _g.stroke();
  }
  put(artLayer('pet-bottle'));
}

function drawSheep(t) {                                          // asleep on her plank, with the chick: tap them for hibernation
  put(artLayer('sheep'), 5, 399 * (1 - (1 + Math.sin(t * 1.7) * 0.02)), { sy: 1 + Math.sin(t * 1.7) * 0.02 });
  put(artLayer('../ui/chick'), 0, isHibernating() ? 0 : -Math.max(0, Math.sin(t * 5)) * 7 * (Math.sin(t * 0.7) > 0.8));     // a little hop now and then
  if (isHibernating()) drawZs(640, 312, 3, 46);
}
