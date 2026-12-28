/* ══════════════════════════════════════════════
   PIXEL ENGINE — p()/rect() drawing, 3x5 pixel font, lerpCol
   Depends on: config/settings (PX), config/palette (C is used by callers, not here)
══════════════════════════════════════════════ */

// pixel buffer — draw with p(x,y,color)
let _buf, _ctx, _W, _H;

function initBuf(ctx, w, h) { _buf=ctx; _W=w; _H=h; }

function p(x, y, col) {
  if (x<0||y<0||x>=_W||y>=_H) return;
  _buf.fillStyle = col;
  _buf.fillRect(x*PX, y*PX, PX, PX);
}

function rect(x, y, w, h, col) {
  for (let dy=0;dy<h;dy++) for (let dx=0;dx<w;dx++) p(x+dx,y+dy,col);
}

// Filled ellipse centred on art-pixel (cx, cy), radii rx / ry.
function fillEllipse(cx, cy, rx, ry, col) {
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++)
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++)
      if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) p(cx + dx, cy + dy, col);
}

// Draw a tiny sprite from text rows. Each character is one pixel; legend maps a character to a
// colour and "." (or any character not in the legend) is see-through.
function sprite(x, y, rows, legend) {
  rows.forEach((row, dy) => [...row].forEach((ch, dx) => {
    if (legend[ch]) p(x + dx, y + dy, legend[ch]);
  }));
}

function rectOutline(x,y,w,h,col) {
  for(let dx=0;dx<w;dx++){p(x+dx,y,col);p(x+dx,y+h-1,col);}
  for(let dy=1;dy<h-1;dy++){p(x,y+dy,col);p(x+w-1,y+dy,col);}
}

// pixel text — tiny 3×5 font
const FONT = {
  'A':[[1,1,1],[1,0,1],[1,1,1],[1,0,1],[1,0,1]],
  'B':[[1,1,0],[1,0,1],[1,1,0],[1,0,1],[1,1,0]],
  'C':[[0,1,1],[1,0,0],[1,0,0],[1,0,0],[0,1,1]],
  'D':[[1,1,0],[1,0,1],[1,0,1],[1,0,1],[1,1,0]],
  'E':[[1,1,1],[1,0,0],[1,1,0],[1,0,0],[1,1,1]],
  'F':[[1,1,1],[1,0,0],[1,1,0],[1,0,0],[1,0,0]],
  'G':[[0,1,1],[1,0,0],[1,0,1],[1,0,1],[0,1,1]],
  'H':[[1,0,1],[1,0,1],[1,1,1],[1,0,1],[1,0,1]],
  'I':[[1,1,1],[0,1,0],[0,1,0],[0,1,0],[1,1,1]],
  'J':[[0,0,1],[0,0,1],[0,0,1],[1,0,1],[0,1,1]],
  'K':[[1,0,1],[1,1,0],[1,0,0],[1,1,0],[1,0,1]],
  'L':[[1,0,0],[1,0,0],[1,0,0],[1,0,0],[1,1,1]],
  'M':[[1,0,1],[1,1,1],[1,0,1],[1,0,1],[1,0,1]],
  'N':[[1,0,0,1],[1,1,0,1],[1,0,1,1],[1,0,0,1],[1,0,0,1]],   // 4 wide
  'O':[[0,1,0],[1,0,1],[1,0,1],[1,0,1],[0,1,0]],
  'P':[[1,1,0],[1,0,1],[1,1,0],[1,0,0],[1,0,0]],
  'Q':[[0,1,0],[1,0,1],[1,0,1],[1,1,1],[0,1,1]],
  'R':[[1,1,0],[1,0,1],[1,1,0],[1,1,0],[1,0,1]],
  'S':[[0,1,1],[1,0,0],[0,1,0],[0,0,1],[1,1,0]],
  'T':[[1,1,1],[0,1,0],[0,1,0],[0,1,0],[0,1,0]],
  'U':[[1,0,1],[1,0,1],[1,0,1],[1,0,1],[0,1,1]],
  'V':[[1,0,1],[1,0,1],[1,0,1],[1,0,1],[0,1,0]],
  'W':[[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[0,1,0,1,0]],   // 5 wide
  'X':[[1,0,1],[1,0,1],[0,1,0],[1,0,1],[1,0,1]],
  'Y':[[1,0,1],[1,0,1],[0,1,0],[0,1,0],[0,1,0]],
  'Z':[[1,1,1],[0,0,1],[0,1,0],[1,0,0],[1,1,1]],
  ' ':[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
  '.':[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,1,0]],
  "'":[[0,1,0],[0,1,0],[0,0,0],[0,0,0],[0,0,0]],
  '!':[[0,1,0],[0,1,0],[0,1,0],[0,0,0],[0,1,0]],
  '0':[[1,1,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
  '1':[[0,1,0],[1,1,0],[0,1,0],[0,1,0],[1,1,1]],
  '2':[[1,1,1],[0,0,1],[1,1,1],[1,0,0],[1,1,1]],
  '3':[[1,1,1],[0,0,1],[0,1,1],[0,0,1],[1,1,1]],
  '4':[[1,0,1],[1,0,1],[1,1,1],[0,0,1],[0,0,1]],
  '5':[[1,1,1],[1,0,0],[1,1,1],[0,0,1],[1,1,1]],
  '6':[[1,1,1],[1,0,0],[1,1,1],[1,0,1],[1,1,1]],
  '7':[[1,1,1],[0,0,1],[0,1,0],[0,1,0],[0,1,0]],
  '8':[[1,1,1],[1,0,1],[1,1,1],[1,0,1],[1,1,1]],
  '9':[[1,1,1],[1,0,1],[1,1,1],[0,0,1],[1,1,1]],
  '-':[[0,0,0],[0,0,0],[1,1,1],[0,0,0],[0,0,0]],
  ',':[[0,0,0],[0,0,0],[0,0,0],[0,1,0],[1,0,0]],
  '?':[[1,1,1],[0,0,1],[0,1,0],[0,0,0],[0,1,0]],
  ':':[[0,0,0],[0,1,0],[0,0,0],[0,1,0],[0,0,0]],
  '+':[[0,0,0],[0,1,0],[1,1,1],[0,1,0],[0,0,0]],
};
// Fonts are tables of glyphs; a glyph is rows of 0/1 and its row length is its width. FONT is the
// 5-tall font (below). Text functions take an optional font as their last argument.
function glyphWidth(ch, font = FONT) { return (font[ch] || font[' '])[0].length; }

// Width in art-pixels of a string as ptext() will draw it.
function textWidth(str, font = FONT) {
  let w = 0;
  for (const ch of str.toUpperCase()) w += glyphWidth(ch, font) + 1;
  return Math.max(0, w - 1);
}

// Shorten a string to fit in maxPx pixels, ending in "." if it had to be cut.
function fitText(str, maxPx, font = FONT) {
  if (textWidth(str, font) <= maxPx) return str;
  let s = str;
  while (s.length && textWidth(s + '.', font) > maxPx) s = s.slice(0, -1);
  return s + '.';
}

function ptext(x, y, str, col, font = FONT) {
  let cx = x;
  for (const ch of str.toUpperCase()) {
    const glyph = font[ch] || font[' '];
    for (let gy = 0; gy < glyph.length; gy++) for (let gx = 0; gx < glyph[gy].length; gx++) if (glyph[gy][gx]) p(cx + gx, y + gy, col);
    cx += glyph[0].length + 1;
  }
}

// Like ptext(), but each glyph pixel is drawn as a `scale`×`scale` block — a bold, oversized number or
// label (e.g. the wall calendar's day count) without needing a whole separate bitmap font.
function ptextScaled(x, y, str, col, scale, font = FONT) {
  let cx = x;
  for (const ch of str.toUpperCase()) {
    const glyph = font[ch] || font[' '];
    for (let gy = 0; gy < glyph.length; gy++) for (let gx = 0; gx < glyph[gy].length; gx++) if (glyph[gy][gx]) rect(cx + gx * scale, y + gy * scale, scale, scale, col);
    cx += (glyph[0].length + 1) * scale;
  }
}
function textWidthScaled(str, scale, font = FONT) { return textWidth(str, font) * scale; }

// Soft warm glow: a radial gradient centred on art-pixel (cx, cy), fading out over r art-pixels.
// rgb is a string like '255,190,60'.
function glow(cx, cy, r, rgb, alpha) {
  const g = _buf.createRadialGradient(cx*PX, cy*PX, 0, cx*PX, cy*PX, r*PX);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  _buf.fillStyle = g;
  _buf.fillRect((cx - r)*PX, (cy - r)*PX, r*2*PX, r*2*PX);
}

/* ── COLOUR LERP helper ── */
function lerpCol(a, b, t) {
  const ah=a.replace('#',''), bh=b.replace('#','');
  const ar=parseInt(ah.slice(0,2),16), ag=parseInt(ah.slice(2,4),16), ab2=parseInt(ah.slice(4,6),16);
  const br=parseInt(bh.slice(0,2),16), bg=parseInt(bh.slice(2,4),16), bb=parseInt(bh.slice(4,6),16);
  const r=Math.round(ar+(br-ar)*t), g=Math.round(ag+(bg-ag)*t), b2=Math.round(ab2+(bb-ab2)*t);
  const hx = n => n.toString(16).padStart(2, '0');
  return '#' + hx(r) + hx(g) + hx(b2);   // hex, so the result can be fed back into lerpCol
}
