/* ROOM ICONS — the door, treasure chest, palette and cloud beside the feeding card (each its own little canvas, 260 x 260). */
function drawIcon(id, draw) {
  const cv = document.getElementById(id), px = Math.round(56 * Math.min(3.4, (window.devicePixelRatio || 1) * 1.7)), keep = _g;
  cv.width = cv.height = px;
  drawOn(cv.getContext('2d'), px / 260); seed(id.length * 17 + id.charCodeAt(5));
  draw();
  _g = keep;
}
function drawRoomIcons() {
  const T = theme(), L = look(), bold = { w: 11, wob: 3 };
  drawIcon('icon-door', () => {
    shape(boxy(42, 8, 176, 246, 40), WOOD, bold); shape(boxy(66, 32, 128, 222, 40), T.sofa, { w: 9 });
    [[84, 50], [84, 160]].forEach(([x, y]) => shape(boxy(x, y, 92, 76, 30), T.sofaL, { w: 6 })); shape(oval(172, 146, 12, 12), '#ffd45e', { w: 6 });
    // "under construction" barrier across the door, until her bedroom is built
    [30, 230].forEach(x => { line([[x, 100], [x + 1, 250]], '#5a4a44', 15); shape(oval(x, 88, 18, 18), '#ff8a3a', { w: 7 }); });
    const bar = boxy(8, 118, 244, 62, 34), path = toPath(bar);
    _g.save(); _g.clip(path); _g.fillStyle = '#ffd23e'; _g.fill(path); for (let x = -20; x < 280; x += 66) line([[x, 190], [x + 60, 108]], DARK, 27); _g.restore(); line(bar, DARK, 10, true);
  });
  drawIcon('icon-chest', () => {
    shape(boxy(22, 120, 216, 126, 36), WOOD, bold); shape(poly([[22, 126], [26, 72], [62, 40], [198, 40], [234, 72], [238, 126]], 34), WOOD_L, bold);
    [62, 198].forEach(x => shape(boxy(x - 13, 42, 26, 202, 26), '#ffd45e', { w: 7 })); shape(boxy(102, 104, 56, 60, 24), '#ffd45e', { w: 8 }); shape(oval(130, 136, 8, 11), DARK, { w: 0 });
  });
  drawIcon('icon-sync', () => {
    shape(poly([[48, 206], [18, 160], [48, 112], [78, 104], [96, 56], [150, 44], [186, 88], [232, 104], [246, 160], [210, 206]], 34), '#f2faff', { ...bold, ink: '#5b8fb0' });
    [[104, 1], [156, -1]].forEach(([x, s]) => { line([[x, 132 - s * 38], [x + 1, 132 + s * 38]], '#3f8fd0', 15); line([[x - 21, 132 - s * 16], [x, 132 - s * 42], [x + 21, 132 - s * 16]], '#3f8fd0', 15); });
  });
  drawIcon('icon-paint', () => {
    shape(poly([[20, 150], [40, 84], [110, 50], [196, 70], [226, 130], [200, 172], [160, 176], [156, 216], [104, 232], [44, 206]], 38), WOOD_L, bold);
    [[70, 112, (WORM_SKINS[L.worm] || WORM_SKINS.leaf).body], [122, 88, (ACCENTS[L.bowtie] || ACCENTS.red).light], [174, 112, (ACCENTS[L.frames] || ACCENTS.black).dark], [66, 168, '#ffd23e'], [112, 188, '#6cc4e8']].forEach(([x, y, c]) => shape(oval(x, y, 21, 18), c, { w: 6 }));
    line([[154, 156], [226, 42]], '#7a4a24', 21); line([[154, 156], [226, 42]], '#ffb05e', 11); shape(oval(232, 30, 15, 22), '#f0524a', { w: 6 });
  });
}
