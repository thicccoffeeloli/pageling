/* ══════════════════════════════════════════════
   ROOM — mushroom shell, posters, shelves, hanging plants, lantern, candles
   Depends on: pixel/engine, config/palette, state (S)
══════════════════════════════════════════════ */

function drawRoomShell(L) {
  const { W, H, capH } = L;
  // ── MUSHROOM CAP — solid square, fills full top strip
  rect(0, 0, W, capH, C.capR);
  // top edge darker
  rect(0, 0, W, 2, C.capD);
  // bottom rim
  rect(0, capH-3, W, 3, C.capD);
  rect(0, capH-1, W, 1, C.stalkD);
  // white spots scattered across cap
  [[18,5,5,3],[50,3,6,4],[90,6,5,3],[128,4,6,4],[155,7,4,2],[35,11,4,2],[72,9,5,3],[110,11,4,2],[148,11,3,2]].forEach(([sx,sy,sw,sh])=>{
    rect(sx,sy,sw,sh,C.spot); rect(sx+1,sy-1,sw-2,1,C.spot); rect(sx,sy+sh,sw,1,C.spotD);
  });

  // ── MUSHROOM STALK WALLS — full height, cream colour
  // Side walls
  rect(0, capH, 14, H-capH, C.stalkM);
  rect(0, capH, 3, H-capH, C.stalkL);
  rect(11, capH, 3, H-capH, C.stalkD);
  rect(W-14, capH, 14, H-capH, C.stalkM);
  rect(W-14, capH, 3, H-capH, C.stalkD);
  rect(W-3, capH, 3, H-capH, C.stalkL);
  // BACK WALL — fill the ENTIRE interior with cream first; furniture drawn on top after
  rect(14, capH, W-28, H-capH, C.stalkM);
  rect(14, capH, W-28, 3, C.stalkL);
  // subtle vertical grain across full wall height
  for(let x=22; x<W-14; x+=8) rect(x, capH+4, 1, H-capH-36, C.stalkD);

  // ── FLOOR
  for(let y=H-32;y<H;y++){
    rect(14,y,W-28,1,y%4<2?C.floorL:C.floorM);
  }
  for(let x=24;x<W-14;x+=18) for(let y=H-32;y<H;y++) p(x,y,C.plank);
  rect(14,H-33,W-28,2,C.floorD);
}

function drawPosters(L) {
  const { capH } = L;
  const ps1x=48, ps1y=capH+22;
  sprite(ps1x, ps1y, POSTER_APPLE, APPLE_LEGEND);   // the art lives in wall-decor.js
  // The "READ MORE" poster that used to hang right of the window is now the wall calendar
  // (drawWallCalendar, in the same spot) — see pixel/calendar-wall.js.
}

// Two-tier bookcase on the wall between the sofa and the dresser, holding FINISHED books.
// Mirrors the reading shelf on the left. Registers hover regions.
// Holds 10; more than that shows as a "+N" tag next to the label.
function drawDoneShelf(L, finishedBooks) {
  const { doneX: x, doneY: y, doneW: w, doneH: h } = L;
  const PER_ROW = 5, ROWS = 2, BW = 4, BH = 9, STEP = 5;

  // case
  rect(x, y, w, h, C.woodD);
  rect(x+1, y+1, w-2, h-2, C.woodM);
  // boards — row r's books stand on the board at y+11+r*12
  for (let row = 0; row < ROWS; row++) {
    const boardY = y + 11 + row * 12;
    rect(x+1, boardY, w-2, 2, C.woodL);
    rect(x+1, boardY, w-2, 1, C.stalkL);
  }

  // label + overflow tag above the case
  ptext(x+1, y-7, 'DONE', C.stalkD);
  const extra = finishedBooks.length - PER_ROW * ROWS;
  if (extra > 0) ptext(x+18, y-7, extra > 9 ? '9+' : '+' + extra, C.stalkD);

  finishedBooks.slice(0, PER_ROW * ROWS).forEach((book, i) => {
    const row = Math.floor(i / PER_ROW), col = i % PER_ROW;
    const bxS = x + 1 + col * STEP;
    const bY  = y + 11 + row * 12 - BH;
    rect(bxS, bY, BW, BH, bookColor(book));
    rect(bxS, bY, 1, BH, C.black);
    rect(bxS, bY, BW, 1, C.black);
    p(bxS+2, bY+BH-3, C.bkP);                       // star for done
    _bookHitRegions.push({ x: bxS, y: bY, w: BW, h: BH, book, type: 'done' });
  });

  // three dots if nothing finished yet
  if (finishedBooks.length === 0) {
    p(x+11, y+6, C.stalkD); p(x+13, y+6, C.stalkD); p(x+15, y+6, C.stalkD);
  }
}

// Big built-in bookshelf on the left wall holding CURRENTLY-READING books. Registers hover regions.
function drawReadingShelf(L, readingBooks) {
  const { shX, shY, shW, shH } = L;
  rect(shX,shY,shW,shH,C.woodD);
  rect(shX+1,shY+1,shW-2,shH-2,C.woodM);
  // 3 shelf boards
  [shY+18, shY+36, shY+54].forEach(sy=>{
    rect(shX+1,sy,shW-2,2,C.woodL);
    rect(shX+1,sy,shW-2,1,C.stalkL);
  });

  readingBooks.slice(0,9).forEach((book,i)=>{
    const row=Math.floor(i/3), col=i%3;
    const bY=shY+2+row*18, bxStart=shX+2+col*9;
    const bw=7, bh=14;
    rect(bxStart,bY,bw,bh,bookColor(book));
    rect(bxStart,bY,1,bh,C.black);
    rect(bxStart,bY,bw,1,C.black);
    p(bxStart+2,bY+3,C.bkP); p(bxStart+2,bY+4,C.bkP);
    _bookHitRegions.push({x:bxStart,y:bY,w:bw,h:bh,book,type:'reading'});
  });
}

function drawHangingPlants(L) {
  const { W } = L;
  const p1x=W-28, p1y=28;
  rect(p1x,p1y,10,8,C.pot);
  rect(p1x+1,p1y+1,8,3,C.potD);
  rect(p1x-1,p1y-1,12,2,C.pot); // rim
  // trailing vines
  [[p1x,p1y-3],[p1x+2,p1y-6],[p1x+5,p1y-4],[p1x+8,p1y-7],[p1x+10,p1y-5]].forEach(([lx,ly],i)=>{
    p(lx,ly,C.leafM); p(lx+1,ly,C.leafL);
    if(i%2===0){p(lx-1,ly+1,C.leafD);}
  });
  // leaves draping down
  for(let i=0;i<5;i++){
    const lx=p1x-1+i*3, ly=p1y+8+i*4;
    rect(lx,ly,4,3,C.leafM);
    p(lx+1,ly-1,C.leafL);
    p(lx,ly+2,C.leafD);
  }
  // hanging string
  for(let y=p1y-8;y<p1y;y++) p(p1x+5,y,C.woodD);

  // plant pot 2 (smaller, left of window)
  const p2x=54, p2y=24;
  rect(p2x,p2y,7,5,C.pot);
  rect(p2x-1,p2y-1,9,2,C.pot);
  rect(p2x+1,p2y-3,5,3,C.leafM);
  p(p2x+2,p2y-5,C.leafL); p(p2x+3,p2y-5,C.leafL);
  p(p2x+1,p2y-6,C.leafM); p(p2x+4,p2y-6,C.leafM);
  for(let y=p2y-8;y<p2y-1;y++) p(p2x+3,y,C.woodD);
}

function drawLantern(L, frame) {
  const { W } = L;
  const lnX=W-20, lnY=45;
  // chain link to wall
  for(let y=lnY-6;y<lnY;y++) p(lnX+2,y,C.woodD);
  // lantern body
  rect(lnX-2,lnY,8,10,C.lanL);
  rect(lnX-1,lnY+1,6,8,C.lanG);
  // flame inside
  const flicker = Math.sin(frame*0.18)*1|0;
  p(lnX+2,lnY+3+flicker,C.lanF); p(lnX+3,lnY+2+flicker,C.lanF);
  p(lnX+2,lnY+2+flicker,C.candleF); p(lnX+3,lnY+3+flicker,C.candleF);
  // top/bottom caps
  rect(lnX-2,lnY-1,8,2,C.woodD);
  rect(lnX-2,lnY+10,8,2,C.woodD);
  // glow
  glow(lnX+2, lnY+5, 14, '255,200,50', 0.22);
}

// A rainbow of candles along the top of the bookshelf, each with its own flickering flame.
// The heights make a little wave. Colours: CANDLE_COLORS in config/palette.js.
function drawCandles(L, frame) {
  const { shX, shY, shW } = L;
  const HEIGHTS = [8, 6, 9, 7, 9, 6, 8];
  const STEP = 4;                                       // 3px candle + 1px gap
  const x0 = shX + Math.floor((shW - (CANDLE_COLORS.length * STEP - 1)) / 2);
  CANDLE_COLORS.forEach((col, i) => {
    const x = x0 + i * STEP, h = HEIGHTS[i % HEIGHTS.length], top = shY - h;   // body rows: top .. shY-1
    const drip = lerpCol(col, '#000000', 0.3);
    rect(x, top, 3, h, col);
    rect(x + 1, top, 1, h, lerpCol(col, '#ffffff', 0.25));   // highlight stripe
    p(x, top + 3, drip); p(x, top + 4, drip);                // wax drip
    p(x + 1, top - 1, C.candleW);                            // wick
    const flick = Math.sin(frame * 0.14 + i * 1.7) > 0 ? 1 : 0;
    p(x + 1, top - 2, C.candleF);
    p(x + 1, top - 3 - flick, C.lanF);
    glow(x + 1, top - 3, 7, '255,190,60', 0.16);
  });
}