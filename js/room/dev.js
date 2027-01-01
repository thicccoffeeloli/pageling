/* ══════════════════════════════════════════════
   TEST MODE — for trying out moods and such without touching the real save.
   Hidden: tap the words "Feeding card" 5 times quickly and a small cog appears in the room (5 more hides it).
   While testing, NOTHING is saved or synced: "Back to normal", or closing the page, brings the real save back.
   Depends on: everything in room.html, so it loads just before main.js
══════════════════════════════════════════════ */

const DEV_KEY = 'pageling_dev';
let _testing = false;

/* Nothing gets out while testing. (syncNow and the follow-the-other-window code both wait while syncBusy says so.) */
const _realSave = save, _realWriteLocal = writeLocal, _realSyncBusy = syncBusy;
save = function () { if (_testing) countPetals(); else _realSave(); };
writeLocal = function () { if (!_testing) _realWriteLocal(); };
syncBusy = function () { return _testing || _realSyncBusy(); };

function startTesting() {
  if (_testing) return true;
  if (_syncing) { toast('Syncing right now. Try again in a second'); return false; }
  save();
  _testing = true;
  return true;
}
function stopTesting() {
  if (!_testing) return;
  stopCelebration(); closeSheets();
  if ($('add-book-form').classList.contains('open')) closeBookForm();
  editingLogId = null;
  _testing = false; _skyTest = {};
  S = { ...defaultState(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };      // the real one never left
  _base = readBase();
  checkHunger(); save(); render(); renderDev();
  toast('Back to normal');
}

function testMood(mood) {
  S.hibernating = false; S.mood = mood;
  if (isHibernating()) {                                     // she only shows a mood when there's something to read
    const book = { id: 'test', title: 'Test book', author: '', totalPages: 300, pagesRead: 0, type: 'leisure', done: false, colorIdx: 0 };
    S.books.push(book); S.activeBookId = book.id;
    S.leisureQuota = S.leisureQuota || 10;
  }
}
function testPet(goal) {
  if (!_pet) return;
  const at = goal === 'couch' ? PET_SPOTS.couchIn : PET_SPOTS[goal];
  Object.assign(_pet, { hop: null, lift: 0, goal, x: at.x, y: at.y, tx: at.x, ty: at.y });
  petArrive();
}
// Everything as a new person finds it: an empty room, no name, and the tour.
function testIntroduction() {
  stopCelebration(); _skyTest = {};
  S = defaultState();
  checkHunger(); render();
  startTour();
}
// A normal evening for the moon, so she's always out.
const MOONS = { 'New moon': 0, Crescent: 0.1, 'Half moon': 0.25, 'Nearly full': 0.4, 'Full moon': 0.5, 'Just past full': 0.6, 'Other half': 0.75, 'Last crescent': 0.9 };
const testSky = (hour, phase) => () => { _skyTest = { hour, phase }; };
const TESTS = {
  'New person': { 'See the introduction': testIntroduction },
  Mood: { Happy: () => testMood('happy'), Hungry: () => testMood('hungry'), Starving: () => testMood('starving'), Withering: () => testMood('withering'), Hibernating: () => { S.hibernating = true; } },
  Chinchilla: { Eat: () => testPet('food'), Drink: () => testPet('water'), Nap: () => testPet('bed'), Sofa: () => testPet('couch') },
  Sky: { Sunrise: testSky(7), Day: testSky(12), Sunset: testSky(18.25), Dusk: testSky(19.5), Night: testSky(22), 'Real time': testSky() },
  Moon: Object.fromEntries(Object.entries(MOONS).map(([name, phase]) => [name, testSky(22, phase)])),
  Other: { 'Book done party': () => startCelebration('Test book'), '+500 petals': () => { S.petalDays['2000-01-01'] = (S.petalDays['2000-01-01'] || 0) + 500; } },
};
$('dev-tests').innerHTML = Object.entries(TESTS).map(([group, all]) =>
  `<h3>${group}</h3><div class="form-actions">${Object.keys(all).map(name => `<button class="btn secondary" data-test="${group}|${name}">${name}</button>`).join('')}</div>`).join('');
$('dev-tests').addEventListener('click', e => {
  const b = e.target.closest('[data-test]');
  if (!b || !startTesting()) return;
  const [group, name] = b.dataset.test.split('|');
  closeSheets();
  if (group === 'Mood') stopCelebration();
  TESTS[group][name]();
  save(); render(); renderDev();
});
$('dev-stop').addEventListener('click', stopTesting);

function renderDev() {
  $('dev-button').classList.toggle('hidden', !_testing && !localStorage.getItem(DEV_KEY));
  $('dev-button').classList.toggle('testing', _testing);
  $('dev-button').innerHTML = ICON.cog + (_testing ? ' Testing: nothing is saved' : '');
  $('dev-stop').classList.toggle('hidden', !_testing);
}
let _devTaps = [];
document.querySelector('.feed-card h1').addEventListener('click', () => {
  _devTaps = [..._devTaps, Date.now()].filter(t => Date.now() - t < 3000);
  if (_devTaps.length < 5) return;
  _devTaps = [];
  if (localStorage.getItem(DEV_KEY)) { stopTesting(); localStorage.removeItem(DEV_KEY); } else localStorage.setItem(DEV_KEY, '1');
  renderDev();
});
renderDev();
