/* ══════════════════════════════════════════════
   CELEBRATION — "you finished a book": how long it lasts, and the confetti. Drawn by drawParty in room/scene.js.
   Depends on: config/settings (PARTY, PW, PH)
══════════════════════════════════════════════ */

let _celebration = null;   // { title, until, confetti[] } while a party is on

function startCelebration(title) {
  _celebration = {
    title,
    until: Date.now() + PARTY.ms,
    confetti: Array.from({ length: PARTY.count }, () => newConfetti(true)),
  };
}

function stopCelebration() { _celebration = null; }

function isCelebrating() {
  if (_celebration && Date.now() > _celebration.until) _celebration = null;
  return _celebration !== null;
}

function newConfetti(anywhere) {
  return {
    x: Math.random() * PW,
    y: anywhere ? Math.random() * PH : -2,
    vx: (Math.random() - 0.5) * 0.3,
    vy: 0.35 + Math.random() * 0.5,
    col: PARTY.colors[Math.floor(Math.random() * PARTY.colors.length)],
    phase: Math.random() * 6.28,
  };
}
