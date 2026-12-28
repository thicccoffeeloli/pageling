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
if (checkHunger()) save();
render();
startFireAnim();

// She gets hungrier at midnight even if the app is left open, so re-check every minute
// and whenever you come back to the window.
function recheckHunger() { if (checkHunger()) { save(); render(); } }
setInterval(recheckHunger, 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) recheckHunger(); });
