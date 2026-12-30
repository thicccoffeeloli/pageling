/* ══════════════════════════════════════════════
   DRAW WORM — Pageling, from the hand-drawn layers in art/layers/ (cut from art/originals/).
   The app moves and recolours them; only the party hat and the turning page are drawn here.
   Depends on: room/crayon, room/art-layers, room/looks, page-flip
══════════════════════════════════════════════ */

const _art = {};
Object.keys(ART_LAYERS).forEach(name => { const im = new Image(); im.src = `art/layers/${name}.webp`; _art[name] = im; });
const artReady = () => Object.values(_art).every(im => im.complete);

// A layer, recoloured. tints: [colour, blend mode, strength]. Only the drawn parts take the colour.
function artLayer(name, tints = [], as = name) {
  const [x, y, w, h] = ART_LAYERS[name];
  return sticker('art-' + as, [x, y, w, h], () => {
    _g.imageSmoothingQuality = 'high';
    if (!_art[name].naturalWidth) return;                    // picture missing: leave a gap, not a blank room
    _g.drawImage(_art[name], x, y, w, h);
    tints.forEach(([col, mode, alpha = 1]) => { _g.globalCompositeOperation = mode; _g.globalAlpha = alpha; _g.fillStyle = col; _g.fillRect(x, y, w, h); });
    _g.globalAlpha = 1; _g.globalCompositeOperation = 'destination-in'; _g.drawImage(_art[name], x, y, w, h); _g.globalCompositeOperation = 'source-over';
  }, JSON.stringify(tints));
}

const NECK = [790, 1362];
const WORM_UP = -85;                                             // where she sits on the sofa, compared with the drawing
const stroke = (pts, col, w) => { _g.strokeStyle = col; _g.lineWidth = w; _g.stroke(toPath(pts, false)); };

// A dye for the worm's skin. weak = how pale she has gone (0 to 1).
function skinDye(weak = 0) {
  const skin = WORM_SKINS[look().worm] || WORM_SKINS.leaf;
  return [...(skin.asDrawn ? [] : [[skin.body, 'color']]), ...(weak ? [['#a59a6a', 'color', weak * 0.75], ['#d8cfa8', 'multiply', weak * 0.6]] : [])];
}

function drawWorm(mood, t, { party }) {
  if (mood === 'withering' && !party) return drawWormWithered(t);
  const L = look(), low = mood === 'starving' && !party ? 0.4 : 0, tint = skinDye(low);
  const bow = ACCENTS[L.bowtie] || ACCENTS.red, frames = ACCENTS[L.frames] || ACCENTS.black;
  _g.save(); _g.translate(0, WORM_UP + (party ? -Math.abs(Math.sin(t * 6)) * 45 : 0));
  const base = _g.getTransform();                               // where the sofa has been moved to

  // body in thin upright strips, so the tail end can wag
  const body = artLayer('body', tint), step = 4, W = body.cv.width, wag = low ? 3 : party ? 26 : 12;
  for (let i = 0; i < W; i += step) {
    const u = Math.max(0, (i / W - 0.55) / 0.45);
    const x = Math.round(body.x * _artScale + base.e) + i, y = (body.y + u * u * (Math.sin(t * (party ? 9 : 2.2)) * wag + low * 30)) * _artScale + base.f;
    _g.setTransform(1, 0, 0, 1, 0, 0); _g.drawImage(body.cv, i, 0, step, body.cv.height, x, y, step, body.cv.height);
  }
  _g.setTransform(base);

  // head, nodding gently round the neck
  _g.save();
  _g.translate(NECK[0], NECK[1] + Math.sin(t * 1.9) * 4 + low * 14);
  _g.rotate(-low * 0.2 + Math.sin(t * (party ? 7 : 1.1)) * (party ? 0.07 : 0.018));
  _g.translate(-NECK[0], -NECK[1]);
  put(artLayer('head', tint));
  const blink = party || (mood === 'happy' && t % 4.3 < 0.2);
  put(artLayer('face-' + (blink ? 'blink' : ['hungry', 'starving'].includes(mood) ? mood : 'happy')));
  put(artLayer('glasses', L.frames !== 'black' ? [[frames.dark, 'source-atop', 0.8], ['#ffffff', 'soft-light', 0.2]] : []));
  if (party) put(sticker('party-hat', [690, 860, 230, 220], drawPartyHat));
  _g.restore();

  put(artLayer('bow', L.bowtie !== 'red' ? [[bow.light, 'color'], [bow.light, 'source-atop', 0.72]] : []), 0, low * 10);
  _g.restore();
}
// Hibernating: she's away, and a construction barrier stands in front of the sofa. It's built from the drawn plank
// (legs and board) and her sleeping picture; only the warning stripes are drawn here.
function drawHibernatingSign() {
  put(sticker('hibernating', [520, 1330, 660, 500], () => {
    const plank = artLayer('plank'), yellow = artLayer('plank', [['#ffd23e', 'color'], ['#ffe07a', 'source-atop', 0.86]], 'plank-yellow');
    [600, 1100].forEach(x => { _g.save(); _g.translate(x, 1590); _g.rotate(Math.PI / 2); fitLayer(plank, -230, -27, 460, 54); _g.restore(); });
    _g.fillStyle = '#f3cd5c'; _g.fillRect(554, 1440, 592, 190);                // no gaps between the planks
    [0, 1, 2].forEach(k => fitLayer(yellow, 540, 1446 + k * 58, 620, 68));
    [1384, 1626].forEach(y => {                                             // striped rails above and below the board
      const rail = boxy(540, y, 620, 54, 40), path = toPath(rail);
      _g.save(); _g.clip(path); _g.fillStyle = '#ffd23e'; _g.fill(path); for (let x = 500; x < 1200; x += 92) line([[x, y + 64], [x + 58, y - 10]], DARK, 34); _g.restore(); line(rail, DARK, 8, true);
    });
    _g.save(); _g.translate(628, 1536); _g.scale(0.21, 0.21); _g.translate(-815, -1180);      // her picture, as tall as the word
    put(artLayer('worm-sleeping', skinDye())); put(artLayer('sleep-mouth')); put(artLayer('sleep-cap'));
    _g.restore();
    writeInside('Hibernating', 710, 1466, 424, 140, DARK);
  }, look().worm));
}
function drawWormWithered(t) {
  const skin = WORM_SKINS[look().worm] || WORM_SKINS.leaf;
  _g.save(); _g.translate(860, 1656); _g.scale(1, 1 + Math.sin(t * 1.1) * 0.006); _g.translate(-860, -1656);
  put(artLayer('worm-withered', skin.asDrawn ? [] : [[lerpCol(skin.body, '#8a8a80', 0.55), 'color']]));
  _g.restore();
}

// Her book. Its title is a real text element on top (room/ui.js, #cover-title).
function drawHeldBook(book, mood, t) {
  const cover = artLayer('book-cover', [[lerpCol(bookColor(book), '#ffffff', 0.18), 'multiply']]), pages = artLayer('book-pages');
  _g.save();
  if (mood === 'withering') { _g.translate(650, 1815); _g.rotate(-0.16); _g.scale(0.85, 0.85); _g.translate(-614, -1510); }       // dropped on the rug
  put(pages);
  const f = mood === 'withering' ? null : pageFlipProgress();
  if (f !== null) {                                                                                     // a page turning over
    const x = 735 - 250 * f, y = 1440 - 60 * f - Math.sin(Math.PI * f) * 95;
    const leaf = [[563, 1458], [(563 + x) / 2, y - 14], [x, y], [x + 4 - 8 * f, y + 60], [(563 + x) / 2, y + 60], [566, 1480]];
    _g.fillStyle = '#fdf1e6'; _g.fill(toPath(leaf)); _g.strokeStyle = '#dcbfae'; _g.lineWidth = 7; _g.stroke(toPath(leaf));
  }
  put(cover);
  _g.restore();
}

function drawPartyHat() {
  shape(poly([[718, 1070], [806, 890], [892, 1066], [806, 1080]], 34), '#ffd45e');
  [[770, 1035, '#ff7a6e'], [835, 1030, '#6cc4e8'], [805, 965, '#8fd96a']].forEach(([x, y, c]) => shape(oval(x, y, 14, 14), c, { w: 4 }));
  shape(oval(806, 890, 24, 22), '#ff7a6e', { w: 7 });
}

function drawZs(x, y, speed, size) {
  for (let k = 0; k < 3; k++) {
    const ph = (Date.now() / 1000 / speed + k / 3) % 1;
    _g.globalAlpha = Math.min(1, (1 - ph) * 1.6, ph * 6);
    write('z', x + ph * 60 + Math.sin(ph * 9) * 8, y - ph * 110, size * (0.6 + ph * 0.5), '#6a5a9a');
  }
  _g.globalAlpha = 1;
}
