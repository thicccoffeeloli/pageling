/* ══════════════════════════════════════════════
   TOAST — small pop-up message at the bottom of the screen
   Depends on: petals (PETAL), icons
══════════════════════════════════════════════ */

// FIX: was never declared in the original, so the first toast() call threw a ReferenceError.
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.innerHTML = drawIcons(el.innerHTML).replace('🌸', PETAL); el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>el.classList.remove('show'), TOAST_MS);
}
