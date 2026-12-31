/* ══════════════════════════════════════════════
   DECOR — paintings and things you buy with petals. Each can be in the gallery, in the living room, or put away.
   Add a row, get a new thing in the shop. To use a new drawing, add it to art/layers/ and room/art-layers.js first.
   Saved: S.owned['decor:<id>'] = price paid, S.look.hung = { id: 'gallery' | 'living' } (missing = put away).
   Depends on: state, petals, config/shop, room/looks, room/furniture, room/art-layers
══════════════════════════════════════════════ */

// at = where it goes in the gallery, in art pixels: x, y, w, h.  layers = drawings, stacked.
// paper = the colour behind a painting. No paper = a thing that stands on the floor.
const DECOR = {
  sheep:  { name: 'Sleepy sheep',         paper: '#b9b3e6', layers: ['sheep'], at: [10, 40, 46, 34] },
  worm:   { name: 'Portrait of a reader', paper: '#a8d8f0', layers: ['head', 'face-happy', 'glasses', 'bow'], at: [71, 35, 38, 45] },
  salad:  { name: 'Still life with salad', paper: '#ffd9a0', layers: ['pet-lettuce', 'pet-bowl'], at: [125, 40, 44, 35] },
  tea:    { name: 'Tea time',             paper: '#f7c6cf', layers: ['mug'], at: [16, 90, 35, 35] },
  dream:  { name: 'Dreaming',             paper: '#7d86c9', layers: ['worm-sleeping', 'sleep-mouth', 'sleep-cap'], at: [67, 91, 46, 50] },
  cactus: { name: 'Study of a cactus',    paper: '#cfe8b8', layers: ['plant-cactus'], at: [131, 81, 30, 45] },
  bigMug: { name: 'Giant mug',            layers: ['mug'], at: [14, 151, 36, 33] },
  bigCactus: { name: 'Giant cactus',      layers: ['plant-cactus'], at: [140, 128, 28, 56] },
};
const ROOM_NAMES = { living: 'Living room', gallery: 'Gallery' };

let _here = 'living';                         // the room on screen (each device looks around by itself)
const bothRooms = () => document.documentElement.classList.contains('both');      // a laptop shows the living room and the gallery at once
function inThatRoom(room, draw) { const was = _here; _here = room; try { return draw(); } finally { _here = was; } }
const decorId = id => 'art_' + id;            // its name among the furniture
const isPainting = d => !!d.paper;
// The box around all of its drawings.
Object.values(DECOR).forEach(d => {
  const b = d.layers.map(n => ART_LAYERS[n]), x = Math.min(...b.map(a => a[0])), y = Math.min(...b.map(a => a[1]));
  d.box = [x, y, Math.max(...b.map(a => a[0] + a[2])) - x, Math.max(...b.map(a => a[1] + a[3])) - y];
});
// It's furniture, so "Move things" works on it. home = how far from its gallery place it starts in the living room.
Object.entries(DECOR).forEach(([id, d], i) => {
  const [x, y, w, h] = d.at;
  FURNITURE[decorId(id)] = { name: d.name, area: d.at, floor: !isPainting(d), decor: id,
    home: isPainting(d) ? [109 - w / 2 + (i % 3) * 3 - x, 15 + i - y] : [(i % 2 ? 106 : 38) - x, 195 - y - h] };
});

const ownsDecor = id => 'decor:' + id in S.owned;
const decorPrice = id => DECOR[id].price ?? PRICES[isPainting(DECOR[id]) ? 'painting' : 'thing'];
const placeOfDecor = id => ownsDecor(id) && ROOM_NAMES[(look().hung || {})[id]] ? look().hung[id] : null;
const roomOf = id => FURNITURE[id].decor ? placeOfDecor(FURNITURE[id].decor) : 'living';
const inRoom = id => roomOf(id) === _here;
const decorHere = () => Object.keys(FURNITURE).filter(id => FURNITURE[id].decor && inRoom(id));

function buyDecor(id) {
  const { name } = DECOR[id], price = decorPrice(id), have = petalBalance();
  if (ownsDecor(id)) return;
  if (price > have) { toast(`That costs ${petalWord(price)}. ${price - Math.max(0, have)} more to go`); return; }
  if (!confirm(`Buy "${name}" for ${petalWord(price)}? You have ${have}.`)) return;
  S.owned['decor:' + id] = price;
  placeDecor(id, 'gallery');
  toast(`"${name}" is in your gallery 🌸`);
}
// room: 'gallery', 'living' or '' (put away). It starts at its usual place there.
function placeDecor(id, room) {
  const L = look(), hung = { ...(L.hung || {}), [id]: room }, spots = { ...(L.spots || {}) };
  if ((L.hung || {})[id] !== room) delete spots[decorId(id)];
  S.look = { ...L, hung, spots };
  save(); render();
}

/* ── DRAWING ── */
// The drawn frame, any size: its corners stay the same and only its sides stretch.
function drawFrame(x, y, w, h) {
  const im = _art.frame, cut = 26, side = 40, W = im.naturalWidth, H = im.naturalHeight;
  if (!W) return;
  const from = n => [[0, cut], [cut, n - cut * 2], [n - cut, cut]], to = (at, n) => [[at, side], [at + side, n - side * 2], [at + n - side, side]];
  _g.imageSmoothingQuality = 'high';
  from(W).forEach(([sx, sw], i) => from(H).forEach(([sy, sh], k) => { if (i === 1 && k === 1) return; const [dx, dw] = to(x, w)[i], [dy, dh] = to(y, h)[k]; _g.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); }));
}
function drawDecor(id, [x, y, w, h] = DECOR[id].at.map(v => v * 10)) {
  const { paper, layers, box } = DECOR[id], edge = paper ? 42 : 0;
  if (paper) { colour(boxy(x + 12, y + 12, w - 24, h - 24, 40), paper); drawFrame(x, y, w, h); }
  else shadow(x + w / 2, y + h - 6, w * 0.46, 14);
  const k = Math.min((w - edge * 2) / box[2], (h - edge * 2) / box[3]);
  _g.save(); _g.translate(x + w / 2, y + h / 2); _g.scale(k, k); _g.translate(-box[0] - box[2] / 2, -box[1] - box[3] / 2);
  _g.imageSmoothingQuality = 'high';
  layers.forEach(name => { if (_art[name].naturalWidth) _g.drawImage(_art[name], ...ART_LAYERS[name]); });      // straight from the drawing, so it stays sharp when enlarged
  _g.restore();
}
// Things standing on the floor take their turn with the rest of the furniture (room/scene.js).
const standingDecor = () => decorHere().filter(id => FURNITURE[id].floor).map(id => ({ id, feet: FURNITURE[id].area[1] + FURNITURE[id].area[3], draw: () => drawDecor(FURNITURE[id].decor) }));
const hangingDecor = () => Object.fromEntries(decorHere().filter(id => !FURNITURE[id].floor).map(id => [id, () => drawDecor(FURNITURE[id].decor)]));

/* ── THE ROOMS SHEET ── go to a room, buy things, choose where they are */
function goTo(room) {
  _here = bothRooms() ? 'living' : room;                      // (the gallery is already on the pinboard)
  document.body.classList.toggle('in-gallery', _here === 'gallery');
  closeSheets(); render();
}
let _shopShows = '';
function renderDecor() {
  const have = Math.max(0, petalBalance()), { goal, pages } = petalSums(), got = petalsToday();
  $('petal-badge').innerHTML = $('petal-count').innerHTML = PETAL + ' ' + have.toLocaleString();
  $('petal-badge').setAttribute('aria-label', petalWord(have));
  $('petal-today').textContent = !goal ? 'There is no reading goal today, so there are no petals to earn.'
    : got ? `Today: ${pages} pages, goal ${goal}. That's ${petalWord(got)}!`
    : pages < goal ? `Today: ${pages} of ${goal} pages. Every page after that is a petal.`
    : quotaMet() ? 'Goal reached! Every page from here is a petal.' : 'Finish the goal for each book first. Then your extra pages become petals.';
  document.querySelectorAll('[data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === _here));
  const list = Object.entries(DECOR).map(([id, d]) => {
    const mine = ownsDecor(id), at = placeOfDecor(id) || '';
    return `<div class="decor"><canvas id="icon-art-${id}"></canvas><b>${d.name}</b>` + (mine
      ? `<span class="type-toggle">${[['gallery', 'Gallery'], ['living', 'Living room'], ['', 'Away']].map(([r, n]) => `<button class="type-btn${r === at ? ' selected' : ''}" data-decor="${id}" data-room="${r}" aria-pressed="${r === at}" aria-label="${d.name}: ${n}">${n}</button>`).join('')}</span>`
      : `<button class="btn secondary" data-decor="${id}" data-buy aria-label="Buy ${d.name}, ${petalWord(decorPrice(id))}">${PETAL} ${decorPrice(id)}</button>`) + '</div>';
  }).join('');
  if (list !== _shopShows) { $('decor-list').innerHTML = _shopShows = list; drawRoomIcons(); }      // only when something in it changed: the little pictures take a while
  $('gallery-empty').classList.toggle('hidden', _here !== 'gallery' || decorHere().length > 0);
  $('gallery-empty-2').classList.toggle('hidden', inThatRoom('gallery', decorHere).length > 0);
}
$('decor-list').addEventListener('click', e => {
  const b = e.target.closest('[data-decor]');
  if (b) 'buy' in b.dataset ? buyDecor(b.dataset.decor) : placeDecor(b.dataset.decor, b.dataset.room);
});
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => goTo(b.dataset.go)));
['gallery-move', 'rooms-move'].forEach(id => $(id).addEventListener('click', () => setArranging(true)));
