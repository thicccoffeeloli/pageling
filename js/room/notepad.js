/* ══════════════════════════════════════════════
   NOTEPAD — the paper on the pinboard for jotting things down. Saved with every letter, in S.notes, so it syncs like the rest.
   Two devices wrote something at the same time: both are kept (mergeNotes in sync/merge.js).
   Depends on: state (S, save), room/ui ($, render)
══════════════════════════════════════════════ */

$('notepad-text').addEventListener('input', e => { S.notes = e.target.value; save(); });

function renderNotepad() {
  const pad = $('notepad-text');
  if (pad.value === S.notes) return;
  const { selectionStart, selectionEnd, scrollTop } = pad;   // another device's note came in: don't move the cursor
  pad.value = S.notes;
  pad.setSelectionRange(selectionStart, selectionEnd); pad.scrollTop = scrollTop;
}
const _renderBeforeNotepad = render;
render = function () { _renderBeforeNotepad(); renderNotepad(); };
