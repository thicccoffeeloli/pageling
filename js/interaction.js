/* ══════════════════════════════════════════════
   CANVAS INTERACTION — book hover tooltip, worm speech bubble, click-the-worm
   Tooltip look lives in css/styles.css (.book-tip*); speech text in config/text.js;
   speech-bubble colours are read from the CSS variables via cssVar().
   Depends on: state, ui (esc), books (effectiveDailyGoal), config/settings (PW, PH, SPEECH_MS),
               config/text, config/theme, pixel/scene (sceneLayout)
══════════════════════════════════════════════ */

/* ── BOOK HIT REGIONS (filled each frame by drawDoneShelf / drawReadingShelf) ── */
let _bookHitRegions = [];

// Mouse position -> logical pixel-art coordinates (0..PW, 0..PH)
function canvasToPixel(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: Math.floor((e.clientX - r.left) * (PW / r.width)),
    y: Math.floor((e.clientY - r.top)  * (PH / r.height)),
  };
}

/* ── TOOLTIP ── */
(function setupTooltip() {
  const tip = document.createElement('div');
  tip.id = 'book-tip';
  tip.className = 'book-tip';
  document.body.appendChild(tip);
  const canvas = document.getElementById('scene');

  function getHoveredBook(e) {
    const { x, y } = canvasToPixel(canvas, e);
    return _bookHitRegions.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null;
  }

  canvas.addEventListener('mousemove', e => {
    const hit = getHoveredBook(e);
    if (!hit) { canvas.style.cursor = 'default'; tip.classList.remove('show'); return; }

    canvas.style.cursor = 'pointer';
    if (hit.type === 'moon' || hit.type === 'calendar') {            // the moon, or the wall calendar
      tip.innerHTML = `<div class="book-tip-title">${esc(hit.title)}</div><div>${hit.detail}</div>`;
      tip.classList.add('show');
      tip.style.left = (e.clientX + 14) + 'px';
      tip.style.top  = (e.clientY - 10) + 'px';
      return;
    }
    const book = hit.book;
    const lastLog = [...S.logs].reverse().find(l => l.bookId === book.id);
    const lastDate = lastLog ? lastLog.date : '—';
    const pct = Math.round((book.pagesRead || 0) / book.totalPages * 100);
    const kind = book.type === 'urgent' ? '⚡ Urgent' : 'Leisure';
    const badge = hit.type === 'done' ? '✓ Finished'
                : hit.type === 'active' ? '📖 Reading now · ' + kind
                : kind;
    const eff = book.type === 'urgent' ? effectiveDailyGoal(book) : 0;
    const goal = book.type === 'urgent' && book.dailyGoal
      ? `<div class="book-tip-goal">Goal: ${eff} pp/day${eff > book.dailyGoal ? ` (bumped from ${book.dailyGoal})` : ''}${book.deadline ? ' · due ' + book.deadline : ''}</div>` : '';
    tip.innerHTML = `<div class="book-tip-title">${esc(book.title)}</div>
      <div>${badge}</div><div>${book.pagesRead || 0} / ${book.totalPages} pp (${pct}%)</div>
      <div class="book-tip-bar"><div class="book-tip-fill"></div></div>
      <div class="book-tip-last">Last read: ${lastDate}</div>
      ${goal}`;
    tip.querySelector('.book-tip-fill').style.width = pct + '%';
    tip.classList.add('show');
    tip.style.left = (e.clientX + 14) + 'px';
    tip.style.top  = (e.clientY - 10) + 'px';
  });
  canvas.addEventListener('mouseleave', () => { tip.classList.remove('show'); canvas.style.cursor = 'default'; });
})();

/* ── WORM SPEECH ── */
let _speechBubble = null;
function wormSpeech(mood) {
  const lines = WORM_SPEECH[mood] || WORM_SPEECH.happy;
  _speechBubble = { msg: lines[Math.floor(Math.random() * lines.length)], until: Date.now() + SPEECH_MS };
}

function drawSpeechBubble(canvas) {
  if (!_speechBubble || Date.now() > _speechBubble.until) { _speechBubble = null; return; }
  const ctx = canvas.getContext('2d');
  const sc = canvas.getBoundingClientRect().width / PW;
  const { wormX, wormY } = sceneLayout(PW, PH);
  const bx = wormX * sc, by = (wormY - 11) * sc;      // bubble tail points at her head
  const msg = _speechBubble.msg;
  const fill = cssVar('--parch'), line = cssVar('--sage'), ink = cssVar('--forest');

  ctx.save();
  const fs = Math.max(11, Math.round(sc * 3.2));
  ctx.font = `${fs}px 'DM Sans',sans-serif`;
  const tw = ctx.measureText(msg).width;
  const pad = 10, bw = tw + pad * 2, bh = fs + 16;
  const bxOff = Math.min(bx - 10, canvas.width - bw - 8);
  const byOff = Math.max(8, by - bh - 18);
  // box
  ctx.fillStyle = fill; ctx.strokeStyle = line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bxOff, byOff, bw, bh, 6); ctx.fill(); ctx.stroke();
  // tail
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.moveTo(bxOff + 18, byOff + bh); ctx.lineTo(bxOff + 28, byOff + bh); ctx.lineTo(bxOff + 22, byOff + bh + 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bxOff + 18, byOff + bh); ctx.lineTo(bxOff + 22, byOff + bh + 10); ctx.lineTo(bxOff + 28, byOff + bh); ctx.stroke();
  // text
  ctx.fillStyle = ink; ctx.fillText(msg, bxOff + pad, byOff + bh - 8);
  ctx.restore();
}

/* ── CLICK THE WORM ── */
(function setupWormClick() {
  const canvas = document.getElementById('scene');
  canvas.addEventListener('click', e => {
    if (isCelebrating()) { stopCelebration(); return; }   // click ends the party early
    const { x, y } = canvasToPixel(canvas, e);
    const { wormX, wormY } = sceneLayout(PW, PH);
    if (x >= wormX - 14 && x <= wormX + 26 && y >= wormY - 14 && y <= wormY + 20) wormSpeech(isHibernating() ? 'happy' : S.mood);
  });
})();
