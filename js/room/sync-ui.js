/* ROOM SYNC UI — the Sync sheet: connecting, status, and backup files. Depends on: sync/*, room/ui.js */

const SYNC_TEXT = {
  off: 'Syncing isn\'t set up yet. Your progress is saved in this browser only.',
  connecting: 'Connecting...',
  'signed-out': 'Connect each device to GitHub to share your books and your worm between them.',
  visitor: 'Your books are saved in this browser, on this device. Syncing is only for the owner of this Wormiculture, who has a token for it. Anyone else can keep a copy with a backup file.',
  syncing: 'Syncing...',
  ok: 'Everything is synced.',
  offline: 'No connection. Your changes are saved here and will sync when you\'re back online.',
  error: 'Something went wrong. Your progress is still saved on this device.',
};
let _toldNotSyncing = false;
function renderSync() {
  const time = sync.lastAt ? ` Last synced at ${sync.lastAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : '';
  const visitor = sync.status === 'signed-out' && !_base;        // never synced here: a friend trying it out, or a brand new device
  $('sync-status').textContent = SYNC_TEXT[visitor ? 'visitor' : sync.status] + (sync.error ? ' ' + sync.error : '') + (sync.user ? time : '');
  $('sync-user').textContent = sync.user ? 'Saving to ' + sync.user.name + ' on GitHub.' : '';
  $('sync-signin').classList.toggle('hidden', sync.status !== 'signed-out');
  $('sync-account').classList.toggle('hidden', !sync.user);
  $('sync-button').dataset.status = sync.status;
  $('sync-button').classList.toggle('visitor', visitor);
  $('sync-button').querySelector('span').textContent = { 'signed-out': visitor ? 'Backup' : 'Connect', error: 'Fix sync' }[sync.status] || 'Sync';
  if (!visitor && ['signed-out', 'error'].includes(sync.status) && !_toldNotSyncing && !document.querySelector('dialog[open]') && !isEmptyState(S)) {
    _toldNotSyncing = true;                                    // once each time the app is opened
    toast('This device isn\'t syncing. Tap the cloud to fix it');
  }
}
sync.onChange = renderSync;

$('sync-signin').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('sync-signin-btn');
  btn.disabled = true; $('sync-form-error').textContent = '';
  try { await _backend.signIn($('sync-token').value); $('sync-token').value = ''; }
  catch (err) { $('sync-form-error').textContent = err.message; }
  btn.disabled = false;
});
$('sync-now').addEventListener('click', syncNow);
$('sync-signout').addEventListener('click', () => _backend.signOut());

/* ── BACKUP FILES ── */
$('backup-save').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
  a.download = `wormiculture-backup-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
});
$('backup-load').addEventListener('click', () => $('backup-file').click());
$('backup-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let next = null;
  try { next = cleanState(JSON.parse(await file.text())); } catch (err) {}
  if (!next) { toast('That isn\'t a Wormiculture backup file'); return; }
  if (!isEmptyState(S) && !confirm(`Replace what's here now with this backup (${next.books.length + next.chest.length} books, ${next.logs.length} log entries)?${sync.user ? ' This changes your other devices too.' : ''}`)) return;
  adoptState(next);
  queueSync();
  toast('Backup loaded');
});

renderSync();
if (SAVE_REPO.repo) startSync(() => connectGitHub(SAVE_REPO));
