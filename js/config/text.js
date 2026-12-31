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

// The tutorial (js/room/tour.js): what she points at, a heading, and what she says. {goal} = the daily leisure goal.
// Things to point at: any button over the room by its id in HOTSPOTS (js/room/ui.js), or a '.css' / '#id' name.
const TOUR = [
  { at: ['sofa'],     title: () => `Hello, I'm ${wormName()}!`, say: () => (isHibernating() ? "I'm asleep until there's something to read. " : '') + "I'm a bookworm, and I eat the pages you read. Want a quick look around?" },
  { at: ['add'],      title: 'Add a book', say: "Tap the + to add what you're reading. Leisure is for fun. Urgent is for books with a deadline." },
  { at: ['.feed-card'], title: 'Feed me', say: "After you read, type how many pages and press Log. Or pick “Up to page” and type the page you're on." },
  { at: ['gauge'],    title: 'My mood', say: 'Read {goal} leisure pages a day and I stay happy. If you miss a day, I get hungrier. Tap here to change the goal. Urgent books have their own.' },
  { at: ['flame'],    title: 'Your streak', say: 'Every day you feed me adds one. A missed day sets it back to 0.' },
  { at: ['ledge'],    title: 'Going away?', say: "Tap here and I'll hibernate. I won't get hungry, and your streak will wait for you." },
  { at: ['reading'],  title: 'Your books', say: 'Tap this shelf to choose the book I hold, or to finish one or put it on hold. Finished books go in the other bookcase.' },
  { at: ['log', 'stats', 'due'], title: 'Your reading', say: 'Your reading log, where you can fix mistakes. Your stats and badges. And your deadlines.' },
  { at: ['.board-notes [data-sheet=rooms]'], title: 'Petals', say: 'Every page past your daily goal earns a petal. Spend them here on paintings and other things for the gallery.' },
  { at: ['.board-notes [data-sheet=paint]'], title: 'Make it yours', say: 'Change the room, the rug and my colours, and move the furniture and these notes around.' },
  { at: ['.board-notes [data-sheet=notes]'], title: 'A notepad', say: 'Jot down anything here, like books to find or reminders.' },
  { at: ['sofa'],     title: "That's everything!", say: () => 'Tap me to change my name. Tap the ? at the top to see this again.' + (sync.user ? '' : ' Your books are saved in this browser on this device, so always open me here.') },
];
