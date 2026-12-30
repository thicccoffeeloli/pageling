/* ══════════════════════════════════════════════
   MAIN — animation loop + start-up (loaded LAST)
   Depends on: everything
══════════════════════════════════════════════ */

let animFrame;
function startFireAnim() {
  const canvas = document.getElementById('scene');
  function tick() {
    renderScene();
    if (_speechBubble) drawSpeechBubble(canvas);
    animFrame = requestAnimationFrame(tick);
  }
  tick();
}

/* INIT */
const _hungrier = checkHunger();
if (noteHibernateVisit() || _hungrier) save();
render();
startFireAnim();

// She gets hungrier at midnight even if the app is left open, so re-check every minute
// and whenever you come back to the window.
function recheckHunger() { const hungrier = checkHunger(); if (noteHibernateVisit() || hungrier) { save(); render(); } }
setInterval(recheckHunger, 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) recheckHunger(); });
