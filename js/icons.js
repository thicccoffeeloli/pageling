/* ══════════════════════════════════════════════
   ICONS — the little drawings used in text and on buttons. The pictures are in art/ui/, their size in css/room.css (.ico).
   In a message, write the emoji on the left below and drawIcons() swaps it for the drawing.
   Depends on: (nothing)
══════════════════════════════════════════════ */

const ICON = Object.fromEntries(['cross', 'tick', 'pencil', 'zzz', 'chick', 'star', 'box', 'book', 'warn', 'cog', 'mood-happy', 'mood-hungry', 'mood-starving', 'mood-withering'].map(n => [n, `<i class="ico ico-${n}"></i>`]));
const EMOJI_ICONS = { '✕': ICON.cross, '✓': ICON.tick, '✎': ICON.pencil, '💤': ICON.zzz, '🐥': ICON.chick, '📖': ICON.book, '📚': ICON.book, '⚠': ICON.warn };
const drawIcons = html => html.replace(/✕|✓|✎|💤|🐥|📖|📚|⚠/gu, e => EMOJI_ICONS[e]);
