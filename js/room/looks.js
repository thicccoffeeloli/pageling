/* ══════════════════════════════════════════════
   LOOKS — everything you can choose in the "Rooms" and "Paint" sheets. Add a row, get a new choice.
   The choice is saved in S.look (the classic page simply ignores it).
   Depends on: state (S)
══════════════════════════════════════════════ */

const ROOM_THEMES = {
  cottage: { name: 'Mushroom cottage',
    cap: '#ee4f44', spot: '#fff8e6', wall: '#fff1cf', wall2: '#fde3b0', wallD: '#e9bd84', label: '#9a5a30',
    sofa: '#ffcf62', sofaL: '#ffe08e', sofaD: '#eda93c', sofaX: '#a8691c',
    curt: '#ff9d6c', curtD: '#d9683c', rug: '#f28a86', rugL: '#ffc2b4', rugX: '#fff0cf' },
  attic: { name: 'Moonlit attic',
    cap: '#7a62c4', spot: '#ffe79a', wall: '#dadcf8', wall2: '#c8ccf2', wallD: '#a3a6dc', label: '#4b478c',
    sofa: '#f7a8c0', sofaL: '#ffc8d8', sofaD: '#e07a9c', sofaX: '#96405e',
    curt: '#fff3c0', curtD: '#d8b660', rug: '#7fb8dc', rugL: '#bfe2f4', rugX: '#f4f0ff' },
  parlour: { name: 'Rosy parlour',
    cap: '#38a89c', spot: '#fff4e4', wall: '#ffdeda', wall2: '#ffcdc8', wallD: '#eba49e', label: '#a04a58',
    sofa: '#c3a0e6', sofaL: '#dcc4f6', sofaD: '#9c74c8', sofaX: '#5e3c88',
    curt: '#fff6e2', curtD: '#dcb482', rug: '#74c8b4', rugL: '#bce8dc', rugX: '#fff4e0' },
};

// asDrawn = the colours of the original drawing, left alone.
const WORM_SKINS = {
  leaf:  { body: '#88e977', dark: '#35682c', asDrawn: true },
  mint:  { body: '#5fd8c0', dark: '#1f6e60' },
  sky:   { body: '#6cbcf6', dark: '#24588c' },
  lilac: { body: '#bb94f0', dark: '#5c3a92' },
  berry: { body: '#ff8cb0', dark: '#9c3460' },
  honey: { body: '#ffc23e', dark: '#96621a' },
};

const ACCENTS = {
  red:    { light: '#fb0f32', dark: '#8a1220' },
  black:  { light: '#6a6a6a', dark: '#3c3c3c' },
  purple: { light: '#a45cf0', dark: '#5e2ea8' },
  teal:   { light: '#1cc0b0', dark: '#0f7a72' },
  gold:   { light: '#f0b010', dark: '#a06c08' },
  navy:   { light: '#3a6cf0', dark: '#1f3c94' },
  pink:   { light: '#ff5aa4', dark: '#c02c74' },
};

// (New names since the crayon look, so colours picked for the old pixel worm don't recolour the drawing.)
const DEFAULT_LOOK = { room: 'cottage', worm: 'leaf', bowtie: 'red', frames: 'black' };
function look() { return { ...DEFAULT_LOOK, ...(S.look || {}) }; }
function theme() { return ROOM_THEMES[look().room] || ROOM_THEMES.cottage; }
function setLook(key, value) { S.look = { ...look(), [key]: value }; save(); render(); }
