/* ══════════════════════════════════════════════
   PIXEL WORM + BOOK SPRITES — Pageling on the sofa, mood-dependent faces/colours
   Depends on: pixel/engine
══════════════════════════════════════════════ */

// ── HIBERNATING — no reading goal is set at all (isHibernating() in quota.js), so instead of getting
// hungry for nothing she's asleep under a blanket: closed eyes, a slow breathing bob, little z's. Same
// head position/size as her normal pose, so she doesn't jump around when she falls asleep or wakes up.
function drawWormHibernating(wx, wy, frame) {
  const breathe = Math.sin(frame * 0.05) > 0 ? -1 : 0;     // slow, gentle rise/fall
  const by = wy + breathe;
  const bl = WORM.blanket;

  // blanket, draped over where her body and tail normally are
  rect(wx-2, by+2, 26, 11, bl.dark);
  rect(wx-1, by+1, 24, 10, bl.fill);
  rect(wx-1, by+1, 24, 2, bl.light);                       // soft highlight along the top fold
  [[wx+3,by+5],[wx+9,by+7],[wx+15,by+5],[wx+20,by+7]].forEach(([sx,sy]) => {   // a little patchwork
    rect(sx, sy, 2, 2, bl.stitch);
  });

  // HEAD — same as her usual happy pose, poking out of the blanket
  const { dark: bd, body: bc, light: bh } = wormColors('happy');
  rect(wx-6, by-8, 14, 14, bd);
  rect(wx-5, by-7, 12, 12, bc);
  rect(wx-4, by-6, 4, 3, bh);
  p(wx-3, by-5, WORM.headShine);

  // ROSY CHEEKS
  _buf.fillStyle = WORM.cheeks;
  _buf.fillRect((wx-5)*PX, (by+1)*PX, 3*PX, 2*PX);
  _buf.fillRect((wx+5)*PX, (by+1)*PX, 3*PX, 2*PX);

  // NIGHT CAP — instead of the bow: a floppy cone drooping off to the right, a pompom at the tip.
  // Kept short (its lowest point stays well above the mask) so the two don't crowd each other.
  const nc = WORM.nightcap;
  rect(wx-6,by-9,14,2,nc.dark);                              // band hugging the top of her head
  rect(wx-5,by-12,8,4,nc.fill); rect(wx-5,by-12,8,1,nc.light);
  rect(wx+1,by-14,5,3,nc.fill);
  rect(wx+4,by-12,4,3,nc.fill);
  rect(wx+6,by-10,3,3,nc.fill);
  rect(wx+7,by-8,3,3,nc.pompom);                             // pompom at the drooping tip

  // SLEEP MASK — instead of her glasses: a slim band across her eyes with a strap round the sides
  const mk = WORM.mask;
  rect(wx-5,by-3,11,3,mk.band); rect(wx-5,by-3,11,1,mk.light);
  p(wx-6,by-2,mk.band); p(wx-7,by-1,mk.band);
  p(wx+6,by-2,mk.band); p(wx+7,by-1,mk.band);

  // a small peaceful smile, still visible under the mask
  p(wx-1,by+3,WORM.eye); p(wx,by+3,WORM.eye);

  // z z z — drifting up and fading, same idea as the pet's sleeping pose
  const now = Date.now();
  for (let k = 0; k < 2; k++) {
    const ph = ((now / 1000) / 2.4 + k * 0.5) % 1;
    _buf.globalAlpha = 1 - ph;
    ptext(wx + 4 + Math.round(ph * 5), by - 14 - Math.round(ph * 7), 'z', '#dfe8ff');
    _buf.globalAlpha = 1;
  }
}

// ── PIXEL WORM SPRITE
function drawWormPixel(wx, wy, mood, frame, partying) {
  const isH = mood==='happy', isHu=mood==='hungry',
        isSt=mood==='starving', isW=mood==='withering';

  // body colour by mood
  const { body: bc, dark: bd, light: bh } = wormColors(mood);

  // idle bob animation
  const bob = isW ? 0 : (Math.sin(frame*0.10)>0 ? -1 : 0);

  if (isW) {
    // WITHERING — slumped sideways
    // tail segments
    rect(wx+14,wy+14,5,5,bd); rect(wx+15,wy+15,3,3,bc);
    rect(wx+10,wy+10,6,6,bd); rect(wx+11,wy+11,4,4,bc);
    rect(wx+6,wy+7,7,7,bd);   rect(wx+7,wy+8,5,5,bc);
    // body
    rect(wx+2,wy+4,8,8,bd); rect(wx+3,wy+5,6,6,bc);
    // head drooped
    rect(wx-4,wy-4,12,12,bd); rect(wx-3,wy-3,10,10,bc);
    // head highlight
    rect(wx-2,wy-2,4,3,bh);
    // glasses askew
    rect(wx-3,wy,4,3,WORM.glasses.frame); rect(wx-2,wy+1,2,1,WORM.glasses.lens);
    rect(wx+2,wy-1,4,3,WORM.glasses.frame); rect(wx+3,wy,2,1,WORM.glasses.lens);
    // X eyes
    p(wx-2,wy+1,WORM.eye); p(wx-1,wy+2,WORM.eye); p(wx,wy+1,WORM.eye);
    // sad mouth
    p(wx+1,wy+5,WORM.eye); p(wx+2,wy+4,WORM.eye); p(wx+3,wy+5,WORM.eye);
    // bow fallen off - on the side
    rect(wx+6,wy-2,5,3,WORM.bow.dark); p(wx+8,wy-2,WORM.bow.light);
    return;
  }

  const by = wy + bob;

  // BODY SEGMENTS — horizontal caterpillar, curves gently
  // tail
  rect(wx+20,by+10,4,5,bd); rect(wx+21,by+11,2,3,bc); p(wx+21,by+11,bh);
  rect(wx+16,by+7,5,6,bd);  rect(wx+17,by+8,3,4,bc);  p(wx+17,by+8,bh);
  rect(wx+12,by+4,6,7,bd);  rect(wx+13,by+5,4,5,bc);  p(wx+13,by+5,bh);
  // main body
  rect(wx+6,by+2,9,9,bd);   rect(wx+7,by+3,7,7,bc);
  rect(wx+8,by+3,3,3,bh); // belly highlight

  // HEAD — big round, 12×12
  rect(wx-6,by-8,14,14,bd);
  rect(wx-5,by-7,12,12,bc);
  // head highlight
  rect(wx-4,by-6,4,3,bh);
  p(wx-3,by-5,WORM.headShine);

  // ROSY CHEEKS
  _buf.fillStyle=WORM.cheeks;
  _buf.fillRect((wx-5)*PX,(by+1)*PX,3*PX,2*PX);
  _buf.fillRect((wx+5)*PX,(by+1)*PX,3*PX,2*PX);

  // BOW — pink, on top of head (swapped for a party hat while celebrating)
  const bwX=wx, bwY=by-10;
  if (partying) {
    drawPixelPartyHat(wx, by);
  } else {
    // left lobe
    rect(bwX-5,bwY,5,4,WORM.bow.dark); rect(bwX-4,bwY+1,3,2,WORM.bow.light);
    // right lobe
    rect(bwX+1,bwY,5,4,WORM.bow.dark); rect(bwX+2,bwY+1,3,2,WORM.bow.light);
    // centre knot
    rect(bwX-1,bwY,3,4,WORM.bow.dark); p(bwX,bwY+1,WORM.bow.light);
  }

  // CAT-EYE GLASSES
  // left lens — cat-eye shape (wider left, pointed top-right)
  rect(wx-5,by-3,5,4,WORM.glasses.frame);
  rect(wx-4,by-2,3,2,WORM.glasses.lens);
  p(wx-1,by-4,WORM.glasses.frame); // pointed corner
  // right lens
  rect(wx+1,by-3,5,4,WORM.glasses.frame);
  rect(wx+2,by-2,3,2,WORM.glasses.lens);
  p(wx+5,by-4,WORM.glasses.frame); // pointed corner
  // bridge
  p(wx,by-2,WORM.glasses.frame);
  // temples
  p(wx-6,by-1,WORM.glasses.frame); p(wx-7,by,WORM.glasses.frame);
  p(wx+6,by-1,WORM.glasses.frame); p(wx+7,by,WORM.glasses.frame);

  // EYES — big with catch-light
  if (isSt) {
    // half-closed tired
    p(wx-3,by-1,WORM.eye); p(wx-2,by-1,WORM.eye);
    p(wx+2,by-1,WORM.eye); p(wx+3,by-1,WORM.eye);
    // bags
    p(wx-3,by,bd); p(wx+2,by,bd);
  } else {
    // big dot eyes
    rect(wx-4,by-2,3,3,WORM.eye);
    rect(wx+2,by-2,3,3,WORM.eye);
    // catchlight
    p(wx-4,by-2,WORM.eyeShine);
    p(wx+2,by-2,WORM.eyeShine);
  }

  // MOUTH
  if (isH) {
    // smile ^_^
    p(wx-2,by+3,WORM.eye); p(wx-1,by+4,WORM.eye); p(wx,by+4,WORM.eye); p(wx+1,by+3,WORM.eye);
  } else if (isSt) {
    // worried
    p(wx-2,by+4,WORM.eye); p(wx-1,by+3,WORM.eye); p(wx,by+3,WORM.eye); p(wx+1,by+4,WORM.eye);
  } else if (isHu) {
    // flat
    p(wx-2,by+3,WORM.eye); p(wx-1,by+3,WORM.eye); p(wx,by+3,WORM.eye); p(wx+1,by+3,WORM.eye);
  } else {
    // neutral tiny
    p(wx-1,by+3,WORM.eye); p(wx,by+3,WORM.eye);
  }

  // EYELASHES (top of glasses) — 3 little ticks per eye
  if (isH || mood==='hungry') {
    p(wx-5,by-4,bd); p(wx-3,by-5,bd); p(wx-1,by-5,bd);
    p(wx+1,by-5,bd); p(wx+3,by-5,bd); p(wx+5,by-4,bd);
  }
}

// ── PIXEL BOOK
// Word-wrap text into at most maxLines lines that fit maxPx canvas pixels, using whatever font is
// currently set on the canvas. Over-long words are broken with a hyphen; if it still doesn't fit the
// last line ends in "…".
function wrapTextPx(text, maxPx, maxLines) {
  const width = s => _buf.measureText(s).width;
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (let w of words) {
    while (width(w) > maxPx && w.length > 1) {
      if (cur) { lines.push(cur); cur = ''; }
      let n = w.length - 1;
      while (n > 1 && width(w.slice(0, n) + '-') > maxPx) n--;
      lines.push(w.slice(0, n) + '-');
      w = w.slice(n);
    }
    if (!cur) cur = w;
    else if (width(cur + ' ' + w) <= maxPx) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last.length && width(last + '…') > maxPx) last = last.slice(0, -1);
    lines[maxLines - 1] = last + '…';
  }
  return lines;
}

// Draw a book title with the same smooth font as the worm's speech bubbles (not the pixel font).
// (x, y, w, h) is the text area in ART pixels; sizes below are in canvas pixels (1 art pixel = PX).
const BOOK_TITLE_PX = 9;                 // text size
const BOOK_AUTHOR_PX = 7;                // author text size (smaller than the title)
function drawBookTitle(title, author, x, y, w, h, colour, shadow) {
  _buf.save();
  _buf.textAlign = 'center';
  _buf.textBaseline = 'middle';
  const maxPx = w * PX;

  // author: full name if it fits on one line, otherwise first initial + surname ("J. Tolkien")
  let authorLine = '';
  const fullName = (author || '').trim().replace(/\s+/g, ' ');
  if (fullName) {
    _buf.font = `500 ${BOOK_AUTHOR_PX}px 'DM Sans', sans-serif`;
    authorLine = fullName;
    const parts = fullName.split(' ');
    if (_buf.measureText(authorLine).width > maxPx && parts.length > 1)
      authorLine = parts[0][0].toUpperCase() + '. ' + parts[parts.length - 1];
    if (_buf.measureText(authorLine).width > maxPx) authorLine = wrapTextPx(authorLine, maxPx, 1)[0];
  }

  _buf.font = `500 ${BOOK_TITLE_PX}px 'DM Sans', sans-serif`;
  const lines = wrapTextPx(title, maxPx, authorLine ? 2 : 3);
  const lineH = BOOK_TITLE_PX + 2, authorH = BOOK_AUTHOR_PX + 3;
  const cx = Math.round((x + w / 2) * PX);
  const total = lines.length * lineH + (authorLine ? authorH : 0);
  const y0 = Math.round(y * PX + (h * PX - total) / 2 + lineH / 2);
  lines.forEach((line, i) => {
    _buf.fillStyle = shadow; _buf.fillText(line, cx, y0 + i * lineH + 1);   // soft dark edge, for legibility
    _buf.fillStyle = colour; _buf.fillText(line, cx, y0 + i * lineH);
  });
  if (authorLine) {
    const ay = y0 + lines.length * lineH + 1;
    _buf.font = `500 ${BOOK_AUTHOR_PX}px 'DM Sans', sans-serif`;
    _buf.fillStyle = shadow; _buf.fillText(authorLine, cx, ay + 1);
    _buf.fillStyle = colour; _buf.fillText(authorLine, cx, ay);
  }
  _buf.restore();
}

// The book in her hands, seen from BEHIND (she reads it facing us): pages peek over the top and two
// covers in the book's colour sit either side of the spine. Her front cover is on her left, which is
// OUR right, so the title goes on the right half; the left half is the plain back cover.
// Registers a hover region so hovering it shows the book's stats.
const BOOK_W = 32, BOOK_H = 17;
function drawPixelBook(bx, by, book, mood, frame) {
  const cover = bookColor(book);
  const hi  = lerpCol(cover, '#ffffff', 0.28);
  const mid = lerpCol(cover, '#000000', 0.18);
  const lo  = lerpCol(cover, '#000000', 0.38);

  if (mood==='withering') {
    // dropped: a closed book lying on the seat next to her
    rect(bx+10, by+4, 16, 10, C.black);
    rect(bx+11, by+5, 14, 8, cover);
    rect(bx+11, by+5, 14, 1, hi);
    rect(bx+11, by+12, 14, 1, lo);
    _bookHitRegions.push({x:bx+10,y:by+4,w:16,h:10,book,type:'active'});
    return;
  }
  _bookHitRegions.push({x:bx,y:by,w:BOOK_W,h:BOOK_H,book,type:'active'});

  const top = by + 3, ch = BOOK_H - 3;               // covers start under the peeking pages
  rect(bx+1, by-1, BOOK_W-2, 5, C.black);            // dark outline, so the book stands out from the sofa
  rect(bx-1, top-1, BOOK_W+2, ch+2, C.black);
  rect(bx+2, by, BOOK_W-4, 3, C.bkP);                // pages peeking over the top
  rect(bx+2, by+2, BOOK_W-4, 1, C.spotD);

  rect(bx, top, BOOK_W, ch, cover);                  // covers
  rect(bx, top, BOOK_W, 1, hi);                      // lit top edge
  rect(bx, top+ch-1, BOOK_W, 1, lo);                 // shaded bottom edge
  rect(bx, top+1, 1, ch-2, mid);                     // side edges
  rect(bx+BOOK_W-1, top+1, 1, ch-2, mid);

  const half = BOOK_W / 2;
  rect(bx+half-1, top, 2, ch, lo);                   // spine
  rect(bx+half-2, top+1, 1, ch-2, mid);
  rect(bx+half+1, top+1, 1, ch-2, mid);

  // title: on the front cover only
  drawBookTitle(book.title, book.author, bx + half + 2, top, half - 4, ch, C.bkP, lo);

  // a page turning over the top edge (now and then, and in a burst when you log pages)
  const flipT = pageFlipProgress();
  if (flipT !== null) drawPageFlip(bx, by, BOOK_W, flipT);
}

// ── PIXEL PARTY HAT — sits on top of the head (head's top edge is at by-8)
function drawPixelPartyHat(wx, by) {
  const h = WORM.hat;
  rect(wx, by-17, 2, 2, h.pompom);
  rect(wx, by-15, 2, 2, h.cone);
  rect(wx-1, by-13, 4, 2, h.cone);
  rect(wx-2, by-11, 6, 2, h.cone);
  rect(wx-3, by-9, 8, 1, h.brim);
  [[wx+1,by-14],[wx-1,by-12],[wx+2,by-11],[wx-2,by-10],[wx+1,by-10]].forEach(([sx,sy]) => p(sx,sy,h.stripe));
}
