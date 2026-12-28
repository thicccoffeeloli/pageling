/* ══════════════════════════════════════════════
   LOOKS — everything you can choose in the "Rooms" and "Paint" sheets. Add a row, get a new choice.
   The choice is saved in S.look (the classic page simply ignores it).
   Depends on: state (S)
══════════════════════════════════════════════ */

const ROOM_THEMES = {
  cottage: { name: 'Mushroom cottage', asDrawn: true,
    cap: '#ee4f44', spot: '#fff8e6', wall: '#b0dce3', wallD: '#8cc3cd', label: '#7a4020', felt: '#a9cdb0',
    sofa: '#ff5ad6', sofaL: '#f7b2ee',
    curt: '#ff9d6c', curtD: '#d9683c', rug: '#f1d8d6' },
  attic: { name: 'Moonlit attic',
    cap: '#7a62c4', spot: '#ffe79a', wall: '#dadcf8', wallD: '#a3a6dc', label: '#4b478c', felt: '#b9b3e6',
    sofa: '#ffb52e', sofaL: '#ffe08e',
    curt: '#fff3c0', curtD: '#d8b660', rug: '#8fd0ff' },
  parlour: { name: 'Rosy parlour',
    cap: '#38a89c', spot: '#fff4e4', wall: '#ffdeda', wallD: '#eba49e', label: '#a04a58', felt: '#efb6b4',
    sofa: '#a070e0', sofaL: '#dcc4f6',
    curt: '#fff6e2', curtD: '#dcb482', rug: '#8ce8cc' },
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
const DEFAULT_LOOK = { room: 'cottage', worm: 'leaf', bowtie: 'red', frames: 'black', rug: 'apples' };
const RUGS = { apples: 'Apples', plain: 'Plain' };
function look() { return { ...DEFAULT_LOOK, ...(S.look || {}) }; }
function theme() { return ROOM_THEMES[look().room] || ROOM_THEMES.cottage; }
function setLook(key, value) { S.look = { ...look(), [key]: value }; save(); render(); }
