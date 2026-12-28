/* ══════════════════════════════════════════════
   ROOM PALETTE — colours for everything in the pixel scene EXCEPT the worm
   (the worm lives in worm-look.js). Change a colour here, it changes everywhere it's used.
   Depends on: (nothing)
══════════════════════════════════════════════ */

const C = {
  // sky / outside
  sky0:'#0d1022', sky1:'#1a2040', moon:'#f5e9b8', moonsh:'#0d1022',
  star:'#f5f0e0',
  // mushroom
  capR:'#c0392b', capD:'#8a1a18', spot:'#f5edd8', spotD:'#d4c8a8',
  stalkL:'#d4b896', stalkM:'#c8a87a', stalkD:'#a8885a',
  // walls / floor
  wallW:'#3a2810', wallL:'#4a3418', wallD:'#2a1808',
  floorL:'#7a5030', floorM:'#6a4020', floorD:'#5a3010',
  plank:'#4a2c10',
  // wood furniture
  woodL:'#8b5c2a', woodM:'#6b4018', woodD:'#4a2c08',
  // sofa - mossy green like Tsuki
  sofaL:'#5a8a50', sofaM:'#3a6a30', sofaD:'#2a4a20',
  sofaPillow:'#8ab878',
  // plants
  leafL:'#6aaa40', leafM:'#4a8a28', leafD:'#2a6010',
  pot:'#8b4a2a', potD:'#5a2a10',
  // mushroom decor
  mushR:'#d45a3a', mushY:'#e8c030', mushW:'#f0e8d0',
  // books
  bk1:'#c0392b', bk2:'#2a4a8a', bk3:'#2a6a3a', bk4:'#6a3a8a',
  bk5:'#8a6a2a', bk6:'#3a6a8a', bkP:'#f5edd8',
  // tea & table
  tableL:'#8b5c2a', tableM:'#6b4018',
  teaW:'#f5edd8', teaT:'#a06020', saucer:'#e8d5b0', teaFloral:'#e8a0b8',
  // lantern
  lanL:'#d4a830', lanG:'#f8e870', lanF:'#ff9920',
  // candle
  candleW:'#f5f0e0', candleF:'#ffb020',
  // window frame
  winF:'#5a3c20', winG:'#a0c8e0',
  // rug
  rugR:'#8a2a2a', rugD:'#5a1a1a', rugA:'#d4a030',
  // misc
  black:'#1a1008', white:'#f5f5f0', offW:'#e8e0d0',
  shadow:'rgba(0,0,0,0.18)',
  cakeSponge:'#d9a45c', cakeIcing:'#f0a0b8',
  posterBg:'#2a4a2d', posterMint:'#6fcf97',
  // pet things: fluffy bed, food bowl, water bottle
  bedRim:'#f3e8d2', bedRimL:'#fbf3e2', bedRimD:'#e3d5b8', bedIn:'#d9a3b5',
  bowl:'#c07a4a', bowlD:'#9a5a30', bowlRim:'#e8d5b0',
  glass:'#5a8aa8', glassAir:'#cfe6f2', water:'#6fb0e0', metal:'#b0b0b8', metalD:'#80808a',
  moonDark:'rgba(22,30,58,0.6)',                      // the unlit part of the moon
  amber:'#f0a832',
  brown:'#8b6b4a', brownLt:'#c8a070',
  // wall calendar (pixel/calendar-wall.js): page, header tab, ring, and the day-count colour per urgency
  calPage:'#f2e6c8', calPageSh:'#ddc9a0', calRing:'#a89060',
  calSafe:'#3a6a30', calSoon:'#c4851a', calUrgent:'#c0392b', calNone:'#a8885a',
};

// Colour given to each new book (blue first, then red, green...). Used for its shelf spine,
// the cover of the book in the worm's hands, and the swatch in the book list.
const BOOK_COLORS = [C.bk2, C.bk1, C.bk3, C.bk4, C.bk5, C.bk6];

// The row of candles on top of the bookshelf, left to right. Flames + glow are drawn automatically.
const CANDLE_COLORS = ['#c03028', '#e8782a', '#e8c030', '#3a9a48', '#2848a0', '#5a3ab0', '#9a4ab8'];
