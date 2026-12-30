/* ══════════════════════════════════════════════
   THEME — read the page's CSS colours from JS, so css/room.css stays the ONLY place
   the UI colours are defined (canvas drawing can't use CSS variables directly).
   Depends on: css/room.css (:root variables)
══════════════════════════════════════════════ */

// cssVar('--forest')  ->  '#1a2e1a'
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
