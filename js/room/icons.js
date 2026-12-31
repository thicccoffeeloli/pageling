/* LITTLE PREVIEWS — the paintings and things in the Rooms sheet (each its own little canvas, 260 x 260).
   The door, chest, palette and cloud on the pinboard are pictures: art/ui/. */
function drawIcon(id, draw) {
  const cv = document.getElementById(id);
  if (!cv) return;                                           // the shop list isn't there yet: render() draws them right after it
  const px = Math.round(56 * Math.min(3.4, (window.devicePixelRatio || 1) * 1.7)), keep = _g;
  cv.width = cv.height = px;
  drawOn(cv.getContext('2d'), px / 260); seed(id.length * 17 + id.charCodeAt(5));
  draw();
  _g = keep;
}
function drawRoomIcons() {
  if (!_opened) return;                                      // the drawings aren't in yet: scene.js calls this again when they are
  Object.entries(DECOR).forEach(([id, { at: [, , w, h] }]) => { const k = 240 / Math.max(w, h); drawIcon('icon-art-' + id, () => { _g.translate(130 - w * k / 2, 130 - h * k / 2); _g.scale(k / 10, k / 10); drawDecor(id, [0, 0, w * 10, h * 10]); }); });
}
