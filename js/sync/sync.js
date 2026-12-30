/* ══════════════════════════════════════════════
   SYNC — keeps this device and the online save the same. Works offline: changes wait until there's a connection.
   Syncs shortly after every change, when you come back to the app, and once a minute while it's open.
   Depends on: state (S, save), mood, quota, reading, books (editingBookId), logs (editingLogId), ui (render), sync/merge
══════════════════════════════════════════════ */

const SYNC_BASE_KEY = STORAGE_KEY + '_sync';                  // what we and the online save last agreed on (state), and sends we haven't heard back about (pending)
const sync = { status: 'off', user: null, lastAt: null, error: '', onChange: () => {} };
let _backend = null, _base = null, _syncTimer = null, _syncing = false, _syncAgain = false, _syncStarted = 0;

function readBase() { try { return JSON.parse(localStorage.getItem(SYNC_BASE_KEY)); } catch (e) { return null; } }
_base = readBase();
// If this browser's save was wiped but the sync note wasn't, an empty shelf must not look like "delete everything".
if (_base && isEmptyState(S)) _base = null;

// The save and the note about what's been synced are always written together, so they can't disagree.
function writeLocal() {
  if (_base) localStorage.setItem(SYNC_BASE_KEY, JSON.stringify(_base)); else localStorage.removeItem(SYNC_BASE_KEY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
}
save = function () { countPetals(); writeLocal(); queueSync(); };

const newId = () => Math.random().toString(36).slice(2, 10);

function setSync(status, error = '') { sync.status = status; sync.error = error; sync.onChange(); }
function queueSync(ms = 3000) {
  if (!sync.user) return;
  clearTimeout(_syncTimer);
  _syncTimer = setTimeout(syncNow, ms);
}
// Don't swap the data underneath a half-filled form.
function syncBusy() { return editingLogId !== null || document.getElementById('add-book-form').classList.contains('open'); }

function adoptState(next) {
  S = { ...defaultState(), ...copyState(next) };
  checkHunger();
  if (!isHibernating() && S.logs.some(l => l.date === today())) feedIfQuotaMet();   // both devices' pages together may meet today's goal
  countPetals();
  writeLocal();
  render();
}

async function syncNow() {
  if (!_backend || !sync.user) return;
  if (_syncing) { _syncAgain = true; return; }
  if (syncBusy()) { queueSync(3000); return; }
  _syncing = true; _syncAgain = false; _syncStarted = Date.now();
  const user = sync.user;
  setSync('syncing');
  try {
    const sent = copyState(S), known = _base && _base.userId === user.id ? _base : {};
    let merged;
    const device = known.device || newId(), sendId = newId();
    await _backend.update(user.id, raw => {
      const { receipts = {}, ...rest } = raw || {}, remote = raw && cleanState(rest);
      if (raw && !remote) throw new Error('The online save could not be read, so it was left alone.');
      // If the connection dropped right after our last write, we never heard whether it arrived. Our receipt tells us.
      // Then first catch this device up with what that write contained, as if we had heard.
      const arrived = (known.pending || []).find(p => p.sendId === receipts[device]);
      const base = arrived ? arrived.sending : known.state || null;
      const mine = arrived ? mergeStates(arrived.sent, sent, arrived.sending) : sent;
      merged = remote ? mergeStates(base, mine, remote) : mine;
      if (remote && same(merged, remote)) return null;
      _base = { userId: user.id, device, state: known.state || null, pending: [arrived, { sendId, sent, sending: merged }].filter(Boolean) };
      writeLocal();
      return { ...merged, receipts: { ...receipts, [device]: sendId } };
    });
    if (sync.user !== user) return;                           // signed out meanwhile
    if (syncBusy()) queueSync(3000);                          // a form was opened meanwhile: take the changes in afterwards
    else {
      const final = same(S, sent) ? merged : mergeStates(sent, copyState(S), merged);   // you may have tapped something meanwhile
      _base = { userId: user.id, device, state: merged };
      if (same(final, S)) writeLocal(); else adoptState(final);
      if (!same(S, merged)) _syncAgain = true;
    }
    sync.lastAt = new Date();
    setSync('ok');
  } catch (e) {
    const offline = !navigator.onLine || e.code === 'offline';
    console.warn('Sync:', e);
    setSync(offline ? 'offline' : 'error', offline ? '' : e.message);
    clearTimeout(_syncTimer); _syncTimer = setTimeout(syncNow, 30000);
  } finally {
    _syncing = false;
    if (_syncAgain) queueSync(300);
  }
}

async function startSync(connect) {
  setSync('connecting');
  try { _backend = await connect(); }
  catch (e) { console.warn('Sync:', e); setSync('offline'); addEventListener('online', () => startSync(connect), { once: true }); return; }
  _backend.onUser(user => {
    sync.user = user;
    if (user) syncNow(); else setSync('signed-out');
  });
}

document.addEventListener('visibilitychange', () => {        // coming back, or leaving with changes
  if (!sync.user) return;
  syncNow();
  if (!document.hidden && _syncing && Date.now() - _syncStarted > 15000) _backend.giveUp();     // left over from before the phone went to sleep: start afresh
});
addEventListener('online', () => { if (sync.user) syncNow(); });
setInterval(() => { if (sync.user && !document.hidden) syncNow(); }, 60 * 1000);

// Pageling open in two windows on one computer: follow what the other one saved.
addEventListener('storage', e => {
  if (e.key !== STORAGE_KEY || !e.newValue || syncBusy()) return;
  _base = readBase();
  S = { ...defaultState(), ...JSON.parse(e.newValue) };
  render();
});
