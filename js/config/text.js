/* ══════════════════════════════════════════════
   TEXT — words the app says. Edit freely, nothing here affects logic.
   Depends on: (nothing)
══════════════════════════════════════════════ */

const MOOD_LABELS = {
  happy:     'well-fed & happy 🌿',
  hungry:    'a little hungry 🍂',
  starving:  'starving... 😟',
  withering: 'withering away 💀',
};

// What the worm says when you click her. Keys must match the mood names.
const WORM_SPEECH = {
  happy:     ["Just one more chapter... 📖","Mmm, pages taste amazing today!","I could read forever 🌿","This is the best part!","Knowledge is delicious ✨","Reading is my cardio."],
  hungry:    ["Psst... got any pages?","I could really go for a chapter right now...","My tummy is rumbling 📚","Feed me words, please 🥺","Just a few pages would help..."],
  starving:  ["I haven't eaten in days... 😟","Please... just one page...","The words... I need them...","I'm withering without books...","Even a pamphlet would do at this point."],
  withering: ["...I dropped my book...","So... hungry... for... pages...","Is anyone there...?","I can't go on like this 💀","Feed me... before it's too late..."],
};

// Banner shown in the pixel scene. The pixel font only has A-Z, 0-9 and  . ' ! ? , : - +
const PARTY_TEXT = {
  headline: 'BOOK DONE!',
};

// The worm's name and pronouns. You choose them by clicking the worm; they're saved in S.look (name, gender).
const WORM_NAME = 'Pageling';                 // until you give another
const GENDERS = {
  she:  { button: 'She',  they: 'she',  them: 'her',  theyre: "she's",   does: verb => verb + 's' },
  he:   { button: 'He',   they: 'he',   them: 'him',  theyre: "he's",    does: verb => verb + 's' },
  they: { button: 'They', they: 'they', them: 'them', theyre: "they're", does: verb => verb },
};
function wormName() { return (S.look && S.look.name) || WORM_NAME; }
function pronouns() { return GENDERS[S.look && S.look.gender] || GENDERS.she; }
const startCase = s => s.charAt(0).toUpperCase() + s.slice(1);
