/* ══════════════════════════════════════════════
   MAIN — animation loop + start-up (loaded LAST)
   Depends on: everything
══════════════════════════════════════════════ */

// (The next frame is asked for first, so one that goes wrong can't stop the ones after it.)
function animate() { requestAnimationFrame(animate); renderScene(); }

/* INIT */
const _hungrier = checkHunger();
if (noteHibernateVisit() || _hungrier) save();
render();
animate();

// She gets hungrier at midnight even if the app is left open, so re-check every minute
// and whenever you come back to the window.
function recheckHunger() { const hungrier = checkHunger(); if (noteHibernateVisit() || hungrier) { save(); render(); } }
setInterval(recheckHunger, 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) recheckHunger(); });
