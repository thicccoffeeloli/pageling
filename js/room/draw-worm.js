/* ══════════════════════════════════════════════
   DRAW WORM — Pageling, from the hand-drawn layers in art/layers/ (cut from art/originals/).
   The app only moves and recolours them; hungry faces, the blanket and the hats are drawn to match.
   Depends on: room/crayon, room/art-layers, room/looks, page-flip
══════════════════════════════════════════════ */

const _art = {};
Object.keys(ART_LAYERS).forEach(name => { const im = new Image(); im.src = `art/layers/${name}.png`; _art[name] = im; });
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

const EYE = '#24361f', MOUTH = '#c93a20', NECK = [790, 1362];
const stroke = (pts, col, w) => { _g.strokeStyle = col; _g.lineWidth = w; _g.stroke(toPath(pts, false)); };

function drawWorm(mood, t, { party, asleep }) {
  const L = look(), shown = asleep || party ? 'happy' : mood, low = shown === 'withering' ? 1 : shown === 'starving' ? 0.45 : 0;
  const skin = WORM_SKINS[L.worm] || WORM_SKINS.leaf, bow = ACCENTS[L.bowtie] || ACCENTS.red, frames = ACCENTS[L.frames] || ACCENTS.black;
  const tint = [...(skin.asDrawn ? [] : [[skin.body, 'color']]), ...(low ? [['#a59a6a', 'color', low * 0.75], ['#d8cfa8', 'multiply', low * 0.6]] : [])];
  const hop = party ? -Math.abs(Math.sin(t * 6)) * 45 : 0;
  _g.save(); _g.translate(0, hop);
  const base = _g.getTransform();                               // where the sofa has been moved to

  // body in thin upright strips, so the tail end can wag
  const body = artLayer('body', tint), step = 4, W = body.cv.width, wag = low || asleep ? 3 : party ? 26 : 12;
  for (let i = 0; i < W; i += step) {
    const u = Math.max(0, (i / W - 0.55) / 0.45);
    const x = Math.round(body.x * _artScale + base.e) + i, y = (body.y + u * u * (Math.sin(t * (party ? 9 : 2.2)) * wag + low * 30)) * _artScale + base.f;
    _g.setTransform(1, 0, 0, 1, 0, 0); _g.drawImage(body.cv, i, 0, step, body.cv.height, x, y, step, body.cv.height);
  }
  _g.setTransform(base);
  if (asleep) put(sticker('blanket', [640, 1440, 640, 320], drawBlanket), 0, Math.sin(t * 1.4) * 3);

  // head, nodding gently round the neck
  _g.save();
  _g.translate(NECK[0], NECK[1] + (asleep ? Math.sin(t * 1.4) * 4 : Math.sin(t * 1.9) * 4) + low * 14);
  _g.rotate((asleep ? 0.1 : 0) - low * 0.2 + Math.sin(t * (party ? 7 : 1.1)) * (party ? 0.07 : 0.018));
  _g.translate(-NECK[0], -NECK[1]);
  put(artLayer('head', tint));
  if (low < 0.5) put(artLayer('cheeks'));
  const blink = t % 4.3 < 0.14;
  if (asleep || blink) [[727, 1200], [878, 1221]].forEach(([x, y]) => stroke([[x - 22, y], [x, y + 13], [x + 22, y]], EYE, 10));
  else ['eye-left', 'eye-right'].forEach(n => {
    const e = artLayer(n), cy = e.y + e.h / 2;
    put(e, 0, low ? cy * 0.45 : 0, { sy: low ? 0.55 : 1 });
    if (low) stroke([[e.x - 10, cy - 14 + (n === 'eye-left' ? 6 : -2)], [e.x + e.w + 10, cy - 14 + (n === 'eye-left' ? -2 : 6)]], darker(skin.body), 8);
  });
  if (asleep) stroke([[784, 1272], [798, 1280], [812, 1273]], MOUTH, 10);
  else if (shown === 'happy') put(artLayer('mouth'));
  else if (shown === 'hungry') stroke([[772, 1276], [798, 1272], [824, 1278]], MOUTH, 13);
  else put(artLayer('mouth'), 0, 2552, { sy: -1 });
  if (asleep) put(sticker('nightcap', [620, 950, 440, 260], drawNightcap));
  else put(artLayer('glasses', L.frames !== 'black' ? [[frames.dark, 'source-atop', 0.8], ['#ffffff', 'soft-light', 0.2]] : []));
  if (party) put(sticker('party-hat', [690, 860, 230, 220], drawPartyHat));
  _g.restore();

  if (!asleep) put(artLayer('bow', L.bowtie !== 'red' ? [[bow.light, 'color'], [bow.light, 'source-atop', 0.72]] : []), 0, low * 10);
  _g.restore();
  if (asleep) drawZs(1070, 1190, 2.8, 66);
}

// Her book. Its title is a real text element on top (room/ui.js, #cover-title).
function drawHeldBook(book, mood, t) {
  const cover = artLayer('book-cover', [[lerpCol(bookColor(book), '#ffffff', 0.18), 'multiply']]), pages = artLayer('book-pages');
  _g.save();
  if (mood === 'withering') { _g.translate(620, 1640); _g.rotate(-0.5); _g.translate(-600, -1560); }       // slipped down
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

function drawBlanket() {
  const edge = [[690, 1520], [780, 1478], [900, 1490], [1010, 1470], [1130, 1490], [1215, 1540], [1240, 1640], [1215, 1722], [1060, 1738], [900, 1730], [760, 1738], [675, 1700], [662, 1600]];
  const pt = poly(edge, 45), path = toPath(pt);
  _g.save(); _g.clip(path);
  const cols = ['#ffb3ba', '#ffe08a', '#a8dcf0', '#ffc78f', '#d3bdf2'];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) shape(boxy(645 + c * 80 + r * 12, 1455 + r * 78, 80, 78), cols[(c + r * 2) % 5], { w: 5, wob: 3 });
  _g.restore();
  line(pt, '#a0567a', 10, true);
}
function drawNightcap() {
  shape(poly([[655, 1130], [690, 1020], [800, 968], [930, 985], [1010, 1060], [1022, 1130], [975, 1110], [945, 1100], [940, 1130]], 36), '#8fa8f0');
  line([[800, 985], [850, 1060], [860, 1110]], '#5a6cb4', 6);
  shape(oval(1012, 1150, 32, 32), '#fff6d8', { ink: '#c0a868' });
  shape(poly([[645, 1115], [800, 1080], [952, 1105], [958, 1150], [800, 1128], [652, 1165]], 34), '#fff6d8', { ink: '#c0a868' });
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
