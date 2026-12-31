/* ══════════════════════════════════════════════
   ART LAYERS — the hand-drawn pictures in art/layers/: where each one sits, loading them, and recolouring them.
   Depends on: room/crayon
══════════════════════════════════════════════ */

// Where each cut-out layer sits on the 1800 x 1980 drawing: [x, y, width, height].
const ART_LAYERS = {
  "head": [637, 1044, 328, 324],
  "body": [693, 1336, 615, 347],
  "glasses": [653, 1050, 309, 221],
  "bow": [693, 1326, 189, 92],
  "sofa": [369, 1153, 963, 660],
  "sofa-legs": [458, 1742, 785, 70],
  "rug": [55, 1514, 1717, 353],
  "rug-apples": [139, 1528, 1546, 299],
  "window-frame": [579, 474, 632, 619],
  "book-cover": [465, 1389, 298, 260],
  "book-pages": [472, 1372, 279, 86],
  "add-book": [1335, 786, 121, 170],
  "worm-withered": [448, 1258, 822, 398],
  "mug": [147, 1438, 136, 126],
  "table": [75, 1494, 280, 322],
  "due": [1387, 456, 318, 329],
  "log": [1339, 217, 184, 206],
  "mood-board": [48, 1230, 354, 194],
  "pet-bed": [1371, 1508, 429, 227],
  "pet-bowl": [1466, 1767, 168, 107],
  "pet-lettuce": [1463, 1739, 167, 84],
  "flame": [1214, 1081, 134, 194],
  "plank": [539, 1067, 687, 64],
  "sleep-cap": [531, 845, 435, 337],
  "sheep": [452, 289, 194, 110],
  "stats": [1525, 207, 250, 233],
  "face-happy": [680, 1181, 239, 118],
  "face-hungry": [712, 1181, 178, 118],
  "face-starving": [673, 1186, 247, 127],
  "face-blink": [681, 1183, 235, 113],
  "mood-needle": [201, 1380, 85, 42],
  "pet-bottle": [1286, 1570, 161, 303],
  "pet-water": [1332, 1598, 88, 149],
  "worm-sleeping": [602, 951, 499, 564],
  "sleep-mouth": [771, 1148, 54, 54],
  "awning": [0, 0, 1800, 141],
  "awning-spots": [54, 0, 1704, 80],
  "curtain-rod": [460, 438, 904, 54],
  "curtains": [465, 477, 878, 624],
  "floor": [0, 1542, 1800, 438],
  "shelf-3": [1358, 948, 408, 598],
  "shelf-5": [1358, 900, 408, 978],
  "word-finished": [55, 182, 357, 67],
  "word-reading": [1454, 867, 257, 54],
  "cushion-blue": [555, 1354, 197, 210],
  "cushion-heart": [752, 1353, 231, 202],
  "cushion-star": [931, 1322, 289, 263],
  "plant-aloe": [570, 930, 96, 162],
  "plant-cactus": [751, 924, 87, 175],
  "plant-vase": [960, 917, 83, 184],
  "plant-trough": [1077, 1003, 118, 96],
  "spine": [0, 0, 84, 254],
  "spine-bands": [0, 0, 84, 254],
  "party-hat": [0, 0, 258, 274],
  "cupcake": [0, 0, 160, 195],
  "frame": [0, 0, 158, 109],
  "pet-sit": [-145, -213, 208, 215],
  "pet-asleep": [-98, -182, 196, 184],
  "../ui/page-yellow": [0, 0, 166, 305],
  "../ui/z": [0, 0, 38, 40],
  "../ui/chick": [676, 312, 97, 87],
  "../ui/pin": [0, 0, 58, 61],
  "sun-1": [-112, -112, 224, 224],
  "sun-2": [-112, -112, 224, 224],
  "sun-3": [-112, -112, 224, 224],
  "moon-full": [-75, -75, 150, 150],
  "moon-dark": [-75, -75, 150, 150],
  "stars-1": [-102, -102, 204, 204],
  "stars-2": [-102, -102, 204, 204],
  "stars-3": [-102, -102, 204, 204]
};

// A picture that keeps trying if the connection drops, and repaints the room when it arrives.
function loadPicture(src) {
  const im = new Image();
  let tries = 0;
  im.onload = () => { im.ready = true; repaintEverything(); };
  im.onerror = () => setTimeout(() => { im.src = `${src}?try=${tries}`; }, Math.min(20000, 300 * 2 ** ++tries));
  im.src = src;
  return im;
}
const _art = {}, _artStarted = Date.now();
const artPicture = name => _art[name] = _art[name] || loadPicture(`art/layers/${name}.webp`);
// Pictures only needed now and then wait until the room is up, so it opens sooner.
const LATER = ['rug-apples', 'worm-withered', 'worm-sleeping', 'sleep-cap', 'sleep-mouth', 'face-hungry', 'face-starving', 'party-hat', 'cupcake', 'frame'];
const _artFirst = Object.keys(ART_LAYERS).filter(name => !LATER.includes(name)).map(artPicture);
// After 6 seconds the room opens with whatever is there. The rest appears as it comes in.
const artReady = () => _artFirst.every(im => im.ready) || Date.now() - _artStarted > 6000;

// A layer, recoloured. tints: [colour, blend mode, strength]. Only the drawn parts take the colour.
function artLayer(name, tints = [], as = name) {
  const [x, y, w, h] = ART_LAYERS[name], im = artPicture(name);
  return sticker('art-' + as, [x, y, w, h], () => {
    _g.imageSmoothingQuality = 'high';
    if (!im.ready) return;                                   // not here yet: leave a gap, not a blank room
    _g.drawImage(im, x, y, w, h);
    if (!tints.length) return;
    tints.forEach(([col, mode, alpha = 1]) => { _g.globalCompositeOperation = mode; _g.globalAlpha = alpha; _g.fillStyle = col; _g.fillRect(x, y, w, h); });
    _g.globalAlpha = 1; _g.globalCompositeOperation = 'destination-in'; _g.drawImage(im, x, y, w, h); _g.globalCompositeOperation = 'source-over';
  }, JSON.stringify(tints));
}
