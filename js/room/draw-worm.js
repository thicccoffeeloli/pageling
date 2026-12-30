/* ══════════════════════════════════════════════
   DRAW WORM — Pageling, from the hand-drawn layers in art/layers/ (cut from art/originals/).
   The app moves and recolours them; only the turning page is drawn here.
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

// Her glasses and bow tie, in the colours picked in the Paint sheet.
function drawGlasses(at) {
  const { frames } = look(), c = ACCENTS[frames] || ACCENTS.black;
  put(artLayer('glasses', frames !== 'black' ? [[c.dark, 'source-atop', 0.8], ['#ffffff', 'soft-light', 0.2]] : []), ...at);
}
function drawBow(at) {
  const { bowtie } = look(), c = ACCENTS[bowtie] || ACCENTS.red;
  put(artLayer('bow', bowtie !== 'red' ? [[c.light, 'color'], [c.light, 'source-atop', 0.72]] : []), ...at);
}

function drawWorm(mood, t, { party }) {
  if (mood === 'withering' && !party) return drawWormWithered(t);
  const low = mood === 'starving' && !party ? 0.4 : 0, tint = skinDye(low);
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
  drawGlasses([]);
  if (party) { _g.save(); _g.translate(850, 1092); _g.rotate(-0.26); put(artLayer('party-hat'), -92, -196); _g.restore(); }      // tilted, on the side of her head
  _g.restore();

  drawBow([0, low * 10]);
  _g.restore();
}
// Hibernating: she's away, and a sticky note is pinned to the back of the sofa, with her sleeping picture on it.
function drawHibernatingSign() {
  put(sticker('hibernating', [640, 1160, 420, 420], () => {
    fitLayer(artLayer('../ui/note', [['#ffe25e', 'multiply']]), 655, 1186, 390, 380);
    fitLayer(artLayer('../ui/pin'), 820, 1164, 60, 63);
    _g.save(); _g.translate(850, 1328); _g.scale(0.28, 0.28); _g.translate(-815, -1180);
    put(artLayer('worm-sleeping', skinDye())); put(artLayer('sleep-mouth')); put(artLayer('sleep-cap'));
    _g.restore();
    writeInside('Hibernating', 698, 1424, 296, 100, DARK);
  }, look().worm));
  drawZs(902, 1330, 3.2, 84); drawZs(952, 1352, 4.1, 64); drawZs(690, 1350, 3.7, 58);        // lots of z's, floating up inside the note
}
function drawWormWithered(t) {
  const skin = WORM_SKINS[look().worm] || WORM_SKINS.leaf;
  _g.save(); _g.translate(860, 1656); _g.scale(1, 1 + Math.sin(t * 1.1) * 0.006); _g.translate(-860, -1656);
  put(artLayer('worm-withered', skin.asDrawn ? [] : [[lerpCol(skin.body, '#8a8a80', 0.55), 'color']]));
  // her glasses and bow tie are drawn for sitting up, so tip them over to where her eyes and neck are now
  const tipped = (from, to, turn, draw) => { _g.save(); _g.translate(...to); _g.rotate(turn); _g.translate(-from[0], -from[1]); draw([]); _g.restore(); };
  tipped([787, 1372], [778, 1540], -1.2, drawBow);
  tipped([813, 1169], [600, 1428], 0.13, drawGlasses);
  _g.restore();
}

// Her book. While she holds it, its title is a real text element on top (room/ui.js, #cover-title).
// On the floor it's painted on, so the chinchilla can walk in front of it.
function drawHeldBook(book, mood, t) {
  const cover = artLayer('book-cover', [[lerpCol(bookColor(book), '#ffffff', 0.18), 'multiply']]), pages = artLayer('book-pages');
  _g.save();
  if (mood === 'withering') { _g.translate(650, 1815); _g.rotate(-0.16); _g.scale(0.85, 0.85); _g.translate(-614, -1510); }       // dropped on the rug
  put(pages);
  const turned = mood === 'withering' ? null : pageFlipProgress();
  if (turned !== null) {                                       // a page turning over: left to right for us, because we see the book from behind
    const f = 1 - turned;
    const x = 735 - 250 * f, y = 1440 - 60 * f - Math.sin(Math.PI * f) * 95;
    const leaf = [[563, 1458], [(563 + x) / 2, y - 14], [x, y], [x + 4 - 8 * f, y + 60], [(563 + x) / 2, y + 60], [566, 1480]];
    _g.fillStyle = '#fdf1e6'; _g.fill(toPath(leaf)); _g.strokeStyle = '#dcbfae'; _g.lineWidth = 7; _g.stroke(toPath(leaf));
  }
  put(cover);
  if (mood === 'withering') put(sticker('dropped-title', [588, 1480, 146, 146], () => writeTitle(book.title, 592, 1484, 138, 138), book.title));
  _g.restore();
}
// A title on several lines, as big as fits the box. A word that's too long even when small is broken with a hyphen.
function writeTitle(title, x, y, w, h) {
  _g.textAlign = 'center'; _g.textBaseline = 'middle'; _g.fillStyle = '#fffaf0';
  for (let size = 45; size >= 18; size -= 3) {
    _g.font = `${size}px ${HAND_FONT}`;
    const wide = s => _g.measureText(s).width, lines = [];
    let line = '', broken = false;
    title.split(/\s+/).filter(Boolean).forEach(word => {
      if (line && wide(line + ' ' + word) <= w) { line += ' ' + word; return; }
      if (line) lines.push(line);
      while (wide(word) > w) {
        broken = true;
        let n = word.length - 1;
        while (n > 1 && wide(word.slice(0, n) + '-') > w) n--;
        lines.push(word.slice(0, n) + '-'); word = word.slice(n);
      }
      line = word;
    });
    if (line) lines.push(line);
    const room = Math.max(1, Math.floor(h / (size * 1.05)));
    if ((lines.length > room || (broken && size > 27)) && size > 18) continue;
    const shown = lines.slice(0, room);
    if (shown.length < lines.length) shown[room - 1] = shown[room - 1].slice(0, -2) + '…';
    shown.forEach((l, i) => _g.fillText(l, x + w / 2, y + h / 2 + (i - (shown.length - 1) / 2) * size * 1.05));
    return;
  }
}

function drawZs(x, y, speed, size) {
  for (let k = 0; k < 3; k++) {
    const ph = (Date.now() / 1000 / speed + k / 3) % 1;
    _g.globalAlpha = Math.min(1, (1 - ph) * 1.6, ph * 6);
    write('z', x + ph * 60 + Math.sin(ph * 9) * 8, y - ph * 110, size * (0.6 + ph * 0.5), '#6a5a9a');
  }
  _g.globalAlpha = 1;
}
