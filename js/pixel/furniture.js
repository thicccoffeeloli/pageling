/* ══════════════════════════════════════════════
   FURNITURE — rug, sofa + bear, coffee table + tea, floor plant, dresser + lamp
   Depends on: pixel/engine
══════════════════════════════════════════════ */

function drawRug(L) {
  const { W, H } = L;
  const rugX=30, rugY=H-30, rugW=W-55, rugH=16;
  // muted sage-green base
  const rugBase='#6a8a5a', rugBorder='#587848', rugInner='#7a9a68';
  const rugFringe='#c8c090'; // soft cream fringe
  rect(rugX, rugY, rugW, rugH, rugBase);
  // border strip — 1px inside
  rectOutline(rugX+1,rugY+1,rugW-2,rugH-2,rugBorder);
  // inner field — slightly lighter
  rect(rugX+2,rugY+2,rugW-4,rugH-4,rugInner);

  // pixel fruit motifs — apple (5px), cherry (3px), pear (4px), repeated
  function pixelApple(ax,ay){
    // body — red, 3×4
    p(ax+1,ay,  '#c03828'); p(ax+2,ay,  '#c03828');
    p(ax,  ay+1,'#d04030'); p(ax+1,ay+1,'#e05038'); p(ax+2,ay+1,'#d04030'); p(ax+3,ay+1,'#c03828');
    p(ax,  ay+2,'#c03828'); p(ax+1,ay+2,'#d04030'); p(ax+2,ay+2,'#c03828'); p(ax+3,ay+2,'#b02818');
    p(ax+1,ay+3,'#b02818'); p(ax+2,ay+3,'#b02818');
    // highlight
    p(ax+1,ay+1,'#e86050');
    // stem + leaf
    p(ax+2,ay-1,'#5a3a10');
    p(ax+3,ay-1,'#4a7a20'); p(ax+3,ay,  '#4a7a20');
  }
  function pixelCherry(ax,ay){
    // two cherries on a stem
    p(ax+1,ay,  '#8a1818'); p(ax+3,ay,  '#8a1818'); // stems
    p(ax,  ay+1,'#c02828'); p(ax+1,ay+1,'#d03030'); // left cherry
    p(ax+1,ay+2,'#c02828');
    p(ax+2,ay+1,'#c02828'); p(ax+3,ay+1,'#d03030'); // right cherry
    p(ax+3,ay+2,'#c02828');
    p(ax,  ay+1,'#c02828'); p(ax+4,ay+1,'#c02828');
    // highlight
    p(ax,  ay+1,'#e05050'); p(ax+2,ay+1,'#e05050');
    // stem join
    p(ax+2,ay-1,'#5a3a10');
    p(ax+1,ay,  '#5a3a10');
    p(ax+3,ay,  '#5a3a10');
  }
  function pixelPear(ax,ay){
    p(ax+1,ay,  '#8ab020'); p(ax+2,ay,  '#8ab020');
    p(ax,  ay+1,'#a0c830'); p(ax+1,ay+1,'#b0d840'); p(ax+2,ay+1,'#a0c830'); p(ax+3,ay+1,'#90b020');
    p(ax,  ay+2,'#90b020'); p(ax+1,ay+2,'#a0c028'); p(ax+2,ay+2,'#90b020'); p(ax+3,ay+2,'#80a018');
    p(ax+1,ay+3,'#80a018'); p(ax+2,ay+3,'#80a018');
    // stem
    p(ax+2,ay-1,'#5a3a10');
    // highlight
    p(ax+1,ay+1,'#c8e848');
  }

  // Place motifs across the rug — spaced so they're visible but not crowded
  const motifs=[
    {fn:pixelApple, x:rugX+5,  y:rugY+4},
    {fn:pixelCherry,x:rugX+18, y:rugY+5},
    {fn:pixelPear,  x:rugX+30, y:rugY+4},
    {fn:pixelApple, x:rugX+43, y:rugY+4},
    {fn:pixelCherry,x:rugX+56, y:rugY+5},
    {fn:pixelPear,  x:rugX+68, y:rugY+4},
    {fn:pixelApple, x:rugX+81, y:rugY+4},
    {fn:pixelCherry,x:rugX+94, y:rugY+5},
    {fn:pixelPear,  x:rugX+106,y:rugY+4},
  ];
  motifs.forEach(({fn,x,y})=>{
    // only draw if within rug bounds
    if(x>rugX+1 && x+5<rugX+rugW-1 && y>rugY+1 && y+5<rugY+rugH-1) fn(x,y);
  });

  // soft fringe — top and bottom, muted cream
  for(let dx=2;dx<rugW-2;dx+=3){
    p(rugX+dx,rugY-1,rugFringe); p(rugX+dx+1,rugY-1,rugFringe);
    p(rugX+dx,rugY+rugH,rugFringe); p(rugX+dx+1,rugY+rugH,rugFringe);
  }
}

function drawSofa(L) {
  const { sfX, sfY, sfW, sfH } = L;
  // legs
  [[sfX+4,sfY+sfH],[sfX+sfW-6,sfY+sfH]].forEach(([lx,ly])=>{
    rect(lx,ly,3,5,C.woodD);
  });
  // seat
  rect(sfX,sfY,sfW,sfH,C.sofaD);
  rect(sfX+1,sfY+1,sfW-2,sfH-3,C.sofaM);
  rect(sfX+2,sfY+2,sfW-4,sfH-6,C.sofaL);
  // cushion highlight
  rect(sfX+3,sfY+3,sfW-6,4,C.sofaPillow);
  // back
  rect(sfX,sfY-12,sfW,14,C.sofaD);
  rect(sfX+1,sfY-11,sfW-2,12,C.sofaM);
  rect(sfX+2,sfY-10,sfW-4,8,C.sofaL);
  // back highlight
  rect(sfX+3,sfY-10,sfW-6,3,C.sofaPillow);
  // arms
  rect(sfX-3,sfY-12,5,sfH+12,C.sofaD);
  rect(sfX-3,sfY-13,7,3,C.sofaD);
  rect(sfX+sfW-2,sfY-12,5,sfH+12,C.sofaD);
  rect(sfX+sfW-4,sfY-13,7,3,C.sofaD);
  // scatter cushion — small sage green one leaning on left arm
  rect(sfX+4,sfY-9,8,9,C.sofaD);
  rect(sfX+5,sfY-8,6,7,C.leafM);
  p(sfX+7,sfY-6,C.leafL); p(sfX+8,sfY-5,C.leafL); // cross stitch

}

function drawCoffeeTable(L, frame, party) {
  const { H } = L;
  const ctX=42,ctY=H-22,ctW=58,ctH=6;
  // legs
  [[ctX+4,ctY+ctH],[ctX+ctW-6,ctY+ctH]].forEach(([lx,ly])=>{
    rect(lx,ly,3,8,C.woodD);
    rect(lx+1,ly,1,8,C.woodM);
  });
  // tabletop
  rect(ctX,ctY,ctW,ctH,C.woodD);
  rect(ctX+1,ctY+1,ctW-2,ctH-2,C.woodM);
  rect(ctX+1,ctY+1,ctW-2,1,C.woodL); // highlight
  // wood grain
  for(let gx=ctX+8;gx<ctX+ctW-4;gx+=10) p(gx,ctY+2,C.woodD);

  // TEA CUP on coffee table ☕
  const tcX=ctX+ctW/2-4, tcY=ctY-7;
  // saucer
  rect(tcX-1,tcY+5,9,2,C.saucer);
  p(tcX-2,tcY+6,C.saucer); p(tcX+8,tcY+6,C.saucer);
  // cup body
  rect(tcX,tcY,7,6,C.teaW);
  rect(tcX+1,tcY+1,5,2,C.teaT); // tea inside
  // little floral on cup
  p(tcX+1,tcY+3,C.teaFloral); p(tcX+3,tcY+4,C.teaFloral);
  // handle
  p(tcX+7,tcY+1,C.teaW); p(tcX+7,tcY+2,C.teaW); p(tcX+7,tcY+3,C.teaW);
  p(tcX+8,tcY+1,C.teaW); p(tcX+8,tcY+3,C.teaW);
  // steam — animated
  const sm = (frame>>2)%4;
  if(sm===0||sm===1){p(tcX+2,tcY-2,C.offW); p(tcX+4,tcY-3,C.offW);}
  if(sm===1||sm===2){p(tcX+3,tcY-2,C.stalkL); p(tcX+5,tcY-4,C.stalkL);}
  if(sm===2||sm===3){p(tcX+2,tcY-3,C.offW); p(tcX+4,tcY-2,C.offW);}

  // party cake (only while celebrating)
  if (party) {
    const cx = ctX+ctW-10, cy = ctY;
    rect(cx-1,cy-1,11,1,C.saucer);                     // plate
    rect(cx,cy-4,9,3,C.cakeSponge);
    rect(cx,cy-6,9,2,C.cakeIcing);
    p(cx+1,cy-4,C.cakeIcing); p(cx+5,cy-4,C.cakeIcing); p(cx+7,cy-4,C.cakeIcing);   // drips
    p(cx+2,cy-7,C.bk1); p(cx+6,cy-7,C.bk1);            // cherries
    p(cx+4,cy-8,C.candleW); p(cx+4,cy-9,C.candleW);    // candle
    p(cx+4,cy-10,C.candleF);
    if ((frame>>3)%2===0) p(cx+4,cy-11,C.lanF);        // flickering flame
  }
}

function drawFloorPlant(L) {
  const { W, H } = L;
  const pp1x=W-36, pp1y=H-22;
  rect(pp1x,pp1y,7,7,C.pot);
  rect(pp1x+1,pp1y+1,5,3,C.potD);
  rect(pp1x-1,pp1y-1,9,2,C.pot);
  rect(pp1x+1,pp1y-4,5,4,C.leafM);
  p(pp1x,pp1y-3,C.leafL); p(pp1x+3,pp1y-6,C.leafL);
  p(pp1x+5,pp1y-3,C.leafL); p(pp1x+2,pp1y-7,C.leafM);
}

function drawDresser(L, frame) {
  const { W, H } = L;
  const drX=W-28, drY=H-70, drW=14, drH=48;
  rect(drX,drY,drW,drH,C.woodD);
  rect(drX+1,drY+1,drW-2,drH-2,C.woodM);
  rect(drX+1,drY+1,drW-2,1,C.woodL);
  // three drawers
  [10,22,34].forEach(off=>{
    rectOutline(drX+2,drY+off,drW-4,10,C.woodD);
    rect(drX+drW/2-2,drY+off+4,4,2,C.woodL); // knob
    p(drX+drW/2-1,drY+off+4,C.stalkL);
  });
  // legs
  rect(drX+2,drY+drH,3,4,C.woodD); rect(drX+drW-5,drY+drH,3,4,C.woodD);

  // ── ITEMS ON TOP OF DRESSER
  // mushroom lamp — glowing on dresser top
  const mlX=drX+drW-5, mlY=drY-11;
  rect(mlX,mlY+5,3,6,C.stalkL);
  rect(mlX-3,mlY,8,6,C.mushR);
  p(mlX-1,mlY+1,C.spot); p(mlX+2,mlY+2,C.spot);
  const mlFlicker=Math.sin(frame*0.12+3)*0.5+0.5;
  glow(mlX+1, mlY+4, 13, '255,160,60', 0.16 + mlFlicker*0.12);
}
