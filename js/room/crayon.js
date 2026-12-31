/* ══════════════════════════════════════════════
   CRAYON — draws shapes with straight, even outlines and crayon-like shading: scribbles and paper specks.
   All positions are in drawing units (the room is 1800 x 1980).
   Depends on: (nothing)
══════════════════════════════════════════════ */

const HAND_FONT = '"Our Hand", "Patrick Hand", "Comic Sans MS", sans-serif';
let _g = null, _rand = Math.random;

// The colour part of the way from a to b (both #rrggbb).
function lerpCol(a, b, t) {
  return '#' + [1, 3, 5].map(i => { const from = parseInt(a.slice(i, i + 2), 16), to = parseInt(b.slice(i, i + 2), 16); return Math.round(from + (to - from) * t).toString(16).padStart(2, '0'); }).join('');
}

// Forget every ready-made drawing and paint them all again: a picture arrived, or the phone threw them away.
// (Done by room/scene.js at the next frame. It's here because pictures can arrive before that file has loaded.)
let _repaintAll = false;
function repaintEverything() { _repaintAll = true; }

// A hidden canvas. Phones can throw away what's on these when they run short of graphics memory; then everything is painted again.
function watchCanvas(cv) { ['contextlost', 'contextrestored'].forEach(e => cv.addEventListener(e, repaintEverything)); return cv; }
function newCanvas(w, h) { const cv = watchCanvas(document.createElement('canvas')); cv.width = Math.ceil(w); cv.height = Math.ceil(h); return cv; }

// Same seed = same scribbles, so a thing doesn't change its shading each time it's redrawn.
function seed(n) { let a = n * 7919 + 13; _rand = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const jit = a => (_rand() - 0.5) * 2 * a;
function drawOn(ctx, scale, dx = 0, dy = 0) { _g = ctx; ctx.setTransform(scale, 0, 0, scale, dx * scale, dy * scale); ctx.lineCap = ctx.lineJoin = 'round'; }

/* ── OUTLINES ── lists of points */
function oval(cx, cy, rx, ry, from = 0, to = 1) {
  const n = Math.max(8, Math.round((rx + ry) * Math.PI * (to - from) / 34)), full = to - from === 1;
  return Array.from({ length: full ? n : n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
}
// Straight sides with softened corners. step = how rounded they are.
function poly(corners, step = 26, closed = true) {
  const out = [];
  corners.forEach(([x, y], i) => {
    if (!closed && i === corners.length - 1) { out.push([x, y]); return; }
    const [x2, y2] = corners[(i + 1) % corners.length], n = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / step));
    for (let k = 0; k < n; k++) out.push([x + (x2 - x) * k / n, y + (y2 - y) * k / n]);
  });
  return out;
}
const boxy = (x, y, w, h, step) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], step);
function toPath(pts, closed = true) {
  const path = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) { path.moveTo(...mid(pts[n - 1], pts[0])); pts.forEach((pt, i) => path.quadraticCurveTo(...pt, ...mid(pt, pts[(i + 1) % n]))); path.closePath(); }
  else { path.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) path.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[i + 1])); path.lineTo(...pts[n - 1]); }
  return path;
}

/* ── COLOURING IN ── */
let _specks = null;
function specks() {
  if (_specks) return _specks;
  const cv = newCanvas(320, 320), c = cv.getContext('2d'), keep = _rand;
  seed(5); c.fillStyle = '#fff';
  for (let i = 0; i < 900; i++) { c.globalAlpha = 0.1 + _rand() * 0.35; c.beginPath(); c.ellipse(_rand() * 320, _rand() * 320, 0.8 + _rand() * 2.6, 0.6 + _rand() * 1.2, -0.7, 0, 7); c.fill(); }
  _rand = keep;
  return _specks = cv;
}
function scribble(pts, col, { angle = -0.9, gap = 15, strong = 1 } = {}) {      // inside whatever is clipped
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, ca = Math.cos(angle), sa = Math.sin(angle);
  const hi = lerpCol(col, '#ffffff', 0.45), lo = lerpCol(col, '#5a2a10', 0.22);
  for (let d = -R; d < R; d += gap * (0.6 + _rand() * 0.8)) {
    const a = -R * (0.3 + _rand() * 0.7), b = R * (0.3 + _rand() * 0.7), at = t => [cx + ca * t - sa * (d + jit(4)), cy + sa * t + ca * (d + jit(4))];
    _g.strokeStyle = _rand() < 0.5 ? hi : lo; _g.globalAlpha = (0.12 + _rand() * 0.2) * strong; _g.lineWidth = gap * (0.4 + _rand() * 0.6);
    _g.beginPath(); _g.moveTo(...at(a)); _g.quadraticCurveTo(...at((a + b) / 2), ...at(b)); _g.stroke();
  }
  _g.globalAlpha = 1;
  _g.fillStyle = _g.createPattern(specks(), 'repeat'); _g.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10);
}
function colour(pts, col, opt = {}) {
  const path = toPath(pts);
  _g.save(); _g.fillStyle = col; _g.fill(path); _g.clip(path); scribble(pts, col, opt); _g.restore();
}
function line(pts, col, w = 9, closed = false) {
  _g.strokeStyle = col; _g.lineWidth = w; _g.stroke(toPath(pts, closed));
}
// Cream writing on a dark colour, brown on a light one.
const inkOn = col => { const [r, g, b] = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 > 160 ? '#43301f' : '#fffaf0'; };
const darker = col => lerpCol(col, '#3a1408', 0.52);
// A coloured-in shape with an outline: what nearly everything is made of.
function shape(pts, col, { ink = darker(col), w = 9, ...opt } = {}) {
  colour(pts, col, opt);
  if (w) line(pts, ink, w, true);
}
function shadow(cx, cy, rx, ry) { _g.fillStyle = 'rgba(90,40,15,0.2)'; _g.fill(toPath(oval(cx, cy, rx, ry))); }
function write(str, x, y, size, col, align = 'center') { _g.font = `${size}px ${HAND_FONT}`; _g.textAlign = align; _g.textBaseline = 'middle'; _g.fillStyle = col; _g.fillText(str, x, y); }
// As big as fits in a box, and centred by the ink itself, so tall letters and tails stay inside whatever the font.
function writeInside(str, x, y, w, h, col) {
  _g.font = `100px ${HAND_FONT}`; _g.textAlign = 'center'; _g.textBaseline = 'middle';
  const m = _g.measureText(str), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent, k = Math.min(w / m.width, h / (up + down));
  write(str, x + w / 2, y + h / 2 + (up - down) / 2 * k, 100 * k, col);
}
function writeFit(str, x, y, size, maxW, col) {
  _g.font = `${size}px ${HAND_FONT}`;
  let s = str;
  while (s.length > 1 && _g.measureText(s + (s === str ? '' : '…')).width > maxW) s = s.slice(0, -1);
  write(s === str ? s : s.trim() + '…', x, y, size, col);
}

/* ── STICKERS ── a drawing kept ready-made, so moving it costs almost nothing.
   (x, y, w, h) = the area draw() uses. put() places it with its (0, 0) at a spot in the room. */
let _artScale = 1;
const _stickers = new Map();
function sticker(name, [x, y, w, h], draw, key = '') {
  const id = key + '|' + _artScale, old = _stickers.get(name);
  if (old && old.id === id) return old;
  const cv = newCanvas(w * _artScale, h * _artScale), keep = _g;
  drawOn(cv.getContext('2d'), _artScale, -x, -y); seed(name.length * 31 + name.charCodeAt(0));
  draw();
  _g = keep;
  const s = { id, cv, x, y, w, h };
  _stickers.set(name, s);
  return s;
}
function put(s, x = 0, y = 0, { turn = 0, sx = 1, sy = 1 } = {}) {
  _g.save(); _g.translate(x, y); if (turn) _g.rotate(turn); _g.scale(sx, sy);
  _g.drawImage(s.cv, s.x, s.y, s.cv.width / _artScale, s.cv.height / _artScale);
  _g.restore();
}
function dropStickers() { _stickers.clear(); _specks = null; }
