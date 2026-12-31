/* ══════════════════════════════════════════════
   MERGE — combines two versions of the save when both devices changed since they last agreed.
   base = the version both devices last agreed on (null the first time), local = this device, remote = online.
   Nothing here touches the screen, storage or network.
   Depends on: state (defaultState)
══════════════════════════════════════════════ */

// Same contents = same text, whatever order the fields are in.
function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
const same = (a, b) => canon(a) === canon(b);
const copyState = s => JSON.parse(JSON.stringify(s));

// Checks a save that came from outside (online, or a backup file) and tidies it. null = not a Pageling save.
function cleanState(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.books) || !Array.isArray(raw.logs)) return null;
  const s = { ...defaultState(), ...copyState(raw) };
  const num = v => Math.max(0, Math.round(Number(v)) || 0), id = v => String(v).replace(/[^\w-]/g, '');
  const date = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : null;
  const book = b => {
    const out = { ...b, id: id(b.id), title: String(b.title || 'Untitled'), totalPages: Math.max(1, num(b.totalPages)), pagesRead: num(b.pagesRead), type: b.type === 'urgent' ? 'urgent' : 'leisure', done: !!b.done };
    ['deadline', 'startDate', 'finishedDate', 'heldSince'].forEach(k => { if (k in out) out[k] = date(out[k]); });
    ['colorIdx', 'dailyGoal', 'pagesBeforeFinish'].forEach(k => { if (k in out) out[k] = num(out[k]); });
    if ('color' in out && !/^#[0-9a-f]{6}$/i.test(out.color)) delete out.color;
    return out;
  };
  s.books = s.books.filter(b => b && b.id).map(book);
  s.chest = (Array.isArray(s.chest) ? s.chest : []).filter(b => b && b.id).map(book);
  s.logs = s.logs.filter(l => l && l.id && date(l.date)).map(l => ({ ...l, id: id(l.id), bookId: id(l.bookId), bookTitle: String(l.bookTitle || ''), pages: num(l.pages) }));
  if (!['happy', 'hungry', 'starving', 'withering'].includes(s.mood)) s.mood = 'happy';
  ['streak', 'bestStreak', 'leisureQuota'].forEach(k => { s[k] = num(s[k]); });
  ['lastFedDate', 'firstDay', 'lastMoodDay'].forEach(k => { s[k] = date(s[k]); });
  const tidy = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => ok.test(k)).map(([k, v]) => [k, num(v)]));
  s.hibernateDays = s.hibernating && Array.isArray(s.hibernateDays) ? [...new Set(s.hibernateDays.filter(date))].sort() : [];
  s.petalDays = tidy(s.petalDays, /^\d{4}-\d\d-\d\d$/);
  s.owned = tidy(s.owned, /^\w+:\w+$/);
  s.notes = typeof s.notes === 'string' ? s.notes.slice(0, 30000) : '';
  if (s.look && s.look.name && !(typeof s.look.name === 'string' && s.look.name.length <= 20)) s.look.name = '';
  if (s.look && s.look.view && !(typeof s.look.view === 'string' && s.look.view.length < 3e5 && /^data:image\/(webp|png|jpeg);base64,[\w+/=]+$/.test(s.look.view))) s.look.view = '';
  return s;
}

const isEmptyState = s => !s.books.length && !s.logs.length && !(s.chest || []).length && !s.notes;

// One value: whoever changed it wins; if both did, this device wins. With no shared history, online wins.
function mergeValue(hasBase, b, l, r) {
  if (!hasBase) return r === undefined ? l : r;
  return same(l, b) ? r : l;
}
function mergeFields(b, l, r) {
  const out = {};
  new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => {
    const v = mergeValue(!!b, b && b[k], l[k], r[k]);
    if (v !== undefined) out[k] = v;
  });
  return out;
}
// Colours and furniture: piece by piece, so moving a plant here doesn't undo a new wall colour there.
function mergeLook(b, l, r) {
  if (!l || !r) return l || r;
  const out = mergeFields(b, l, r);
  ['spots', 'hung', 'pins'].forEach(k => { if (l[k] || r[k]) out[k] = mergeFields(b && (b[k] || {}), l[k] || {}, r[k] || {}); });
  return out;
}
// The notepad: if both devices wrote something, keep the lines of both.
function mergeNotes(b, l, r) {
  if (l === r || b === r) return l;
  if (b === l) return r;
  const [B, L, R] = [b, l, r].map(t => new Set((t || '').split('\n')));
  const kept = l.split('\n').filter(line => !line.trim() || R.has(line) || !B.has(line));      // minus what the other device crossed out
  const added = r.split('\n').filter(line => line.trim() && !B.has(line) && !L.has(line));
  return [...kept, ...added].join('\n').replace(/^\n+/, '');
}
// Lists of things with ids. Something removed on one device stays removed, unless the other device changed it.
function mergeById(base, local, remote) {
  const map = list => new Map((list || []).map(x => [x.id, x])), B = map(base), L = map(local), R = map(remote), out = [];
  new Set([...R.keys(), ...L.keys()]).forEach(id => {
    const b = B.get(id), l = L.get(id), r = R.get(id);
    if (l && r) out.push(mergeFields(b, l, r));
    else if (!b || !same(l || r, b)) out.push(l || r);
  });
  return out;
}

const FEEDING = ['mood', 'streak', 'bestStreak', 'lastFedDate', 'firstDay', 'lastMoodDay', 'feedUndo'];

function mergeStates(base, local, remote) {
  if (same(local, remote)) return copyState(remote);
  if (base && same(base, local)) return copyState(remote);
  if (base && same(base, remote)) return copyState(local);
  const out = {};

  // settings: hibernation, goal, colours...
  const special = new Set([...FEEDING, 'books', 'chest', 'logs', 'look', 'petalDays', 'owned', 'notes']);
  new Set([...Object.keys(local), ...Object.keys(remote)]).forEach(k => {
    if (!special.has(k)) out[k] = mergeValue(!!base, base && base[k], local[k], remote[k]);
  });

  // both devices were opened during the same hibernation: keep the days of both
  const hd = [base || {}, local, remote].map(s => s.hibernateDays || []);
  if (!out.hibernating) out.hibernateDays = [];
  else if (local.hibernating && remote.hibernating && !same(hd[1], hd[0]) && !same(hd[2], hd[0])) out.hibernateDays = [...new Set([...hd[1], ...hd[2]])].sort();

  const lk = mergeLook(base && base.look, local.look, remote.look);
  if (lk) out.look = lk;

  out.notes = mergeNotes(base ? base.notes || '' : null, local.notes || '', remote.notes || '');

  // petals: day by day (both changed the same day: the bigger one; today's is counted again afterwards). Bought on either = owned
  const b0 = base || {}, days = mergeFields(b0.petalDays || {}, local.petalDays || {}, remote.petalDays || {});
  Object.keys(days).forEach(d => {
    const [b, l, r] = [b0, local, remote].map(s => (s.petalDays || {})[d]);
    if (l !== b && r !== b && l !== undefined && r !== undefined) days[d] = Math.max(l, r);
  });
  out.petalDays = days;
  out.owned = { ...remote.owned, ...local.owned };

  // mood + streak belong together, so take them from one device: the one that fed her most recently
  const feeding = s => Object.fromEntries(FEEDING.map(k => [k, s[k]]));
  const bf = base && feeding(base), lf = feeding(local), rf = feeding(remote);
  const rank = f => (f.lastFedDate || '0000') + '|' + (f.lastMoodDay || '0000');
  const win = bf && same(lf, bf) ? rf : bf && same(rf, bf) ? lf : rank(lf) > rank(rf) ? lf : rf;
  Object.assign(out, win, { bestStreak: Math.max(lf.bestStreak || 0, rf.bestStreak || 0) });

  out.logs = mergeById(base && base.logs, local.logs, remote.logs).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : Number(a.id) - Number(b.id) || 0);

  // books on the shelves and in the chest are one list here, so moving a book is just a change to it
  const all = s => s ? [...s.books.map(b => ({ ...b, _in: 'books' })), ...(s.chest || []).map(b => ({ ...b, _in: 'chest' }))] : [];
  const find = (s, id) => all(s).find(b => b.id === id);
  const pages = (s, id) => s ? s.logs.filter(l => l.bookId === id).reduce((n, l) => n + l.pages, 0) : 0;
  const merged = mergeById(all(base), all(local), all(remote)).map(book => {
    const b = find(base, book.id), l = find(local, book.id), r = find(remote, book.id);
    if (book.done) book.pagesRead = book.totalPages;
    else if (l && r) {                                        // (even when the totals match: both may have read 10 different pages)
      if (!b) book.pagesRead = Math.max(l.pagesRead || 0, r.pagesRead || 0);
      else {
        // Both devices may have read some. Going by the log entries means no page is lost or counted twice;
        // "fix" is any correction made here by hand, without a log entry.
        const fix = (l.pagesRead - b.pagesRead) - (pages(local, book.id) - pages(base, book.id));
        book.pagesRead = r.pagesRead + pages(out, book.id) - pages(remote, book.id) + fix;
      }
      book.pagesRead = Math.max(0, Math.min(book.totalPages, book.pagesRead));
    }
    return book;
  });
  const strip = ({ _in, ...b }) => b;
  out.books = merged.filter(b => b._in !== 'chest').map(strip);
  out.chest = merged.filter(b => b._in === 'chest').map(strip);
  if (!out.books.some(b => b.id === out.activeBookId && !b.done)) out.activeBookId = (out.books.find(b => !b.done) || { id: null }).id;
  return copyState(out);
}
