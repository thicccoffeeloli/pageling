/* ROOM ICONS — the door, treasure chest and paint palette beside the feeding card (each its own little canvas). */
const ICON_SIZE = 26;
function drawIcon(id, draw) {
  const cv = document.getElementById(id);
  cv.width = cv.height = ICON_SIZE * PX;
  initBuf(cv.getContext('2d'), ICON_SIZE, ICON_SIZE);
  draw();
}
function drawRoomIcons() {
  const T = theme(), L = look();
  drawIcon('icon-door', () => {
    box(4, 0, 18, 26, C.woodL); rect(6, 2, 14, 24, INK); rect(7, 3, 12, 23, T.sofa); rect(7, 3, 12, 1, T.sofaL);
    [5, 15].forEach(y => { rectOutline(9, y, 8, 8, T.sofaD); rect(10, y + 7, 6, 1, T.sofaL); });
    disc(16, 14, 1.4, 1.4, C.lanL); p(16, 13, '#fff0b8');
    // "under construction" barrier across the door, until her bedroom is built
    [3, 21].forEach(x => { rect(x, 10, 3, 16, INK); rect(x + 1, 11, 1, 14, '#d8d8e0'); });
    rect(0, 12, 26, 8, INK);
    for (let y = 13; y < 19; y++) for (let x = 1; x < 25; x++) p(x, y, (x + y) % 8 < 4 ? '#f7c531' : INK);
    [4, 22].forEach(x => { disc(x, 9, 1.6, 1.6, INK); disc(x, 9, 0.7, 0.7, '#ee6a28'); });
  });
  drawIcon('icon-chest', () => {
    rect(2, 24, 23, 2, 'rgba(0,0,0,0.25)');
    box(2, 13, 22, 12, '#9a6030'); rect(3, 5, 20, 8, INK); rect(2, 7, 22, 7, INK);
    rect(4, 6, 18, 7, '#b87a40'); rect(3, 8, 20, 5, '#b87a40'); rect(4, 6, 18, 1, '#dca468');
    [5, 18].forEach(x => { rect(x, 5, 3, 20, C.lanL); rect(x + 2, 5, 1, 20, '#a87c18'); });
    rect(2, 13, 22, 1, INK); box(10, 11, 6, 7, C.lanL); rect(12, 14, 2, 2, INK);
  });
  drawIcon('icon-sync', () => {                              // a cloud with an up and a down arrow
    const puff = [[8, 14, 6, 5], [18, 14, 6, 5], [12, 10, 6, 6], [13, 16, 10, 4]];
    puff.forEach(([x, y, a, b]) => disc(x, y, a + 1, b + 1, INK)); puff.forEach(([x, y, a, b]) => disc(x, y, a, b, '#f4f8ff'));
    disc(11, 7, 3, 1, '#ffffff'); rect(5, 18, 16, 1, '#c4d4ea');
    [[9, 1], [16, -1]].forEach(([x, s]) => { rect(x, 10, 2, 8, '#3a78b8'); [1, 2].forEach(i => { const y = s > 0 ? 9 + i : 18 - i; rect(x - i, y, 2 + i * 2, 1, '#3a78b8'); }); });
  });
  drawIcon('icon-paint', () => {
    disc(11, 15, 11, 9, INK); disc(11, 15, 10, 8, '#d9a868'); disc(10, 11, 6, 2, '#ecc48c');
    disc(15, 19, 2.4, 2, INK);
    [[5, 13, WORM_SKINS[L.skin].body], [10, 10, ACCENTS[L.bow].light], [16, 12, ACCENTS[L.glasses].dark], [7, 19, '#e8c030']].forEach(([x, y, c]) => disc(x, y, 2, 1.8, c));
    for (let i = 0; i < 12; i++) rect(24 - i * 0.7 | 0, 3 + i, 2, 1, i < 3 ? '#c0392b' : i < 5 ? '#d8d8e0' : C.woodL);
  });
}
