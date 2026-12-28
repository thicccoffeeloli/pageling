/* ══════════════════════════════════════════════
   SKY + ROUND WINDOW — colours follow the real clock; draws sun/moon/stars/clouds
   Depends on: pixel/engine, pixel/moon, config/sky
══════════════════════════════════════════════ */

// Returns the sky gradient colours (from config/sky.js) + which celestial bodies to show
// for a given hour (0-24, fractional).
function getSkyForHour(hour) {
  const { skyA, skyB, skyC } = skyColorsAt(hour);
  let showStars=false, showMoon=false, showSun=false, sunBig=false;
  let sunCol='#fff5a0';
  if (hour < 6) {                       // night -> pre-dawn
    showStars=true; showMoon=true;
  } else if (hour < 7.5) {              // sunrise
    showSun=true; sunCol='#ffe070';
  } else if (hour < 9) {
    const t=(hour-7.5)/1.5;
    showSun=true; sunCol=lerpCol('#ffe070','#fff088',t);
  } else if (hour < 16) {               // day
    showSun=true; sunCol='#ffffc0'; sunBig=true;
  } else if (hour < 17.5) {
    showSun=true; sunCol='#fff0a0'; sunBig=true;
  } else if (hour < 19) {               // sunset
    const t=(hour-17.5)/1.5;
    showSun=true; sunCol=lerpCol('#fff0a0','#ffe070',t);
  } else if (hour < 20.5) {             // dusk
    const t=(hour-19)/1.5;
    showMoon=true; showStars=(t>0.5);
  } else {                              // night
    showStars=true; showMoon=true;
  }
  return { hour, skyA, skyB, skyC, showStars, showMoon, showSun, sunBig, sunCol };
}

// A round pixel sun: a symmetric 5-row blob with rays, centred on (cx, cy). `highlight` adds a bright
// white centre dot (kept for the midday sun only — the sunrise/sunset one stays a soft warm colour).
function drawPixelSun(cx, cy, col, highlight) {
  rect(cx-2, cy-1, 5, 3, col);
  rect(cx-1, cy-2, 3, 5, col);
  p(cx, cy-4, col); p(cx, cy+4, col);
  p(cx-4, cy, col); p(cx+4, cy, col);
  p(cx-3, cy-3, col); p(cx+3, cy-3, col);
  p(cx-3, cy+3, col); p(cx+3, cy+3, col);
  if (highlight) p(cx, cy, '#ffffff');
}

function drawWindow(L, frame, sky) {
  const { capH, winX, winY, winR } = L;
  const { hour, skyA, skyB, skyC, showStars, showMoon, showSun, sunBig, sunCol } = sky;

  // Sky fill — circle
  for(let dy=-winR;dy<=winR;dy++){
    for(let dx=-winR;dx<=winR;dx++){
      if(dx*dx+dy*dy>=winR*winR) continue;
      const t=Math.max(0,Math.min(1,(dy+winR)/(winR*2)));
      const col = t<0.45 ? lerpCol(skyA,skyB,t/0.45) : lerpCol(skyB,skyC,(t-0.45)/0.55);
      p(winX+dx,winY+dy,col);
    }
  }

  // Stars
  if(showStars){
    [[-8,-10],[4,-12],[-12,-4],[10,-6],[-5,-7],[7,-2],[-10,4],[8,6],[-3,9],[5,11],[-9,8]].forEach(([sx,sy],i)=>{
      if(sx*sx+sy*sy>=winR*winR) return;
      if(Math.sin(frame*0.07+i*1.3)>0.15) p(winX+sx,winY+sy,C.star);
    });
  }

  // Sun — centred in upper half, always fully inside circle
  if(showSun){
    const sxc=winX-2, syc=winY-7;
    if(sunBig){
      drawPixelSun(sxc, syc, sunCol, true);          // midday: high up, bright white centre
    } else {
      drawPixelSun(sxc, winY+6, sunCol, false);       // rising/setting: low in the window, over the hills
    }
  }

  // Horizon hill — only while the sun is rising/setting (low in the window), so it reads as the sun
  // meeting the hills instead of a sun that's mysteriously missing its bottom half.
  if(showSun && !sunBig){
    const hillCol = lerpCol(skyC, '#000000', 0.55), ridgeCol = lerpCol(skyC, sunCol, 0.5);
    for(let dx=-winR; dx<=winR; dx++){
      const maxDy = Math.floor(Math.sqrt(Math.max(0, winR*winR - dx*dx)));   // stay inside the round window
      const bump = Math.sin((dx+winR)*0.35)*1.4 + Math.sin((dx+winR)*0.13)*1.8;   // gentle rolling hills
      const hillTop = Math.round(9 - bump);
      if(hillTop > maxDy) continue;
      p(winX+dx, winY+hillTop, ridgeCol);             // sun-lit ridge line
      for(let dy=hillTop+1; dy<=maxDy; dy++) p(winX+dx, winY+dy, hillCol);
    }
  }

  // Moon — upper-left of the window. Its shape is today's real moon phase (see moon.js)
  if(showMoon) drawMoon(winX-7, winY-7, moonPhase());

  // Clouds — daytime
  if(showSun&&sunBig&&hour>=9&&hour<17){
    [[winX+6,winY+8],[winX-8,winY+12]].forEach(([cx,cy])=>{
      for(let ddx=-3;ddx<=3;ddx++){
        const r2=(winX-cx-ddx)*(winX-cx-ddx)+(winY-cy)*(winY-cy);
        if(r2<winR*winR) rect(cx+ddx-1,cy-1,4,3,'rgba(255,255,255,0.65)');
      }
    });
  }

  // + dividers inside window
  for(let dy=-winR+1;dy<winR;dy++){
    if(dy*dy<winR*winR) p(winX,winY+dy,C.winF);
  }
  for(let dx=-winR+1;dx<winR;dx++){
    if(dx*dx<winR*winR) p(winX+dx,winY,C.winF);
  }

  // Circular frame border — drawn last so it sits on top
  for(let dy=-winR-1;dy<=winR+1;dy++){
    for(let dx=-winR-1;dx<=winR+1;dx++){
      const d=dx*dx+dy*dy;
      if(d>=(winR)*(winR) && d<=(winR+2)*(winR+2)) p(winX+dx,winY+dy,C.winF);
    }
  }
  // Frame highlight top-left
  for(let dy=-winR;dy<=0;dy++) for(let dx=-winR;dx<=0;dx++){
    const d=dx*dx+dy*dy;
    if(d>=(winR-1)*(winR-1)&&d<winR*winR&&dx+dy<-winR*0.5) p(winX+dx,winY+dy,C.stalkM);
  }
  // Sill
  rect(winX-winR-1,winY+winR+2,winR*2+3,3,C.stalkD);
  rect(winX-winR+1,winY+winR+2,winR*2-1,2,C.stalkM);
}
