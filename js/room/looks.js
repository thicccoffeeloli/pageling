/* ══════════════════════════════════════════════
   LOOKS — everything you can choose in the "Rooms" and "Paint" sheets. Add a row, get a new choice.
   The choice is saved in S.look (the classic page simply ignores it).
   Depends on: state (S)
══════════════════════════════════════════════ */

const ROOM_THEMES = {
  cottage: { name: 'Mushroom cottage',
    cap: '#c0392b', capD: '#8a1a18', spot: '#f5edd8',
    wall: '#ecd9b0', wall2: '#e4cd9f', wallD: '#c9aa74', label: '#7a5030',
    sofa: '#5f9456', sofaL: '#85b974', sofaD: '#437540', sofaX: '#24451f',
    curt: '#e08a4c', curtL: '#f4ab70', curtD: '#b4602c',
    rug: '#a8443a', rugL: '#c65f4e', rugX: '#f0dcae' },
  attic: { name: 'Moonlit attic',
    cap: '#4b3b78', capD: '#31264f', spot: '#f3d98b',
    wall: '#9096c0', wall2: '#868cb8', wallD: '#666b9a', label: '#2c2a50',
    sofa: '#d9a53c', sofaL: '#efc766', sofaD: '#b17f26', sofaX: '#5e3f10',
    curt: '#e4dcf0', curtL: '#fbf8ff', curtD: '#b3a7cf',
    rug: '#356479', rugL: '#4b8299', rugX: '#dfe6ee' },
  parlour: { name: 'Rosy parlour',
    cap: '#2f7f78', capD: '#1d5955', spot: '#fdeedd',
    wall: '#f3cbc3', wall2: '#ecbdb5', wallD: '#cf9590', label: '#7a3f48',
    sofa: '#8a5a9c', sofaL: '#b083c0', sofaD: '#6a4379', sofaX: '#3a2146',
    curt: '#fbeed8', curtL: '#ffffff', curtD: '#dcc09a',
    rug: '#468f82', rugL: '#61ab9d', rugX: '#fbeed8' },
};

const WORM_SKINS = {
  leaf:  { body: '#7aaa40', dark: '#446f18', light: '#a8d460' },
  mint:  { body: '#4fb09a', dark: '#226a5b', light: '#8adcc6' },
  sky:   { body: '#5c97d0', dark: '#2a5688', light: '#98c8f0' },
  lilac: { body: '#a07cc8', dark: '#5f3f88', light: '#cdb0ea' },
  berry: { body: '#e0789a', dark: '#96365a', light: '#f8b0c6' },
  honey: { body: '#e0a83c', dark: '#91631a', light: '#f8d078' },
};

const ACCENTS = {
  purple: { light: '#b98ae8', dark: '#6a3fa4' },
  red:    { light: '#e8705c', dark: '#a02c24' },
  teal:   { light: '#58c4b8', dark: '#1f7a72' },
  gold:   { light: '#f8d060', dark: '#b07c18' },
  navy:   { light: '#6484c8', dark: '#28407c' },
  pink:   { light: '#f8a8c8', dark: '#c4547f' },
};

const DEFAULT_LOOK = { room: 'cottage', skin: 'leaf', bow: 'purple', glasses: 'purple' };
function look() { return { ...DEFAULT_LOOK, ...(S.look || {}) }; }
function theme() { return ROOM_THEMES[look().room] || ROOM_THEMES.cottage; }
function setLook(key, value) { S.look = { ...look(), [key]: value }; save(); render(); }

// Her colours right now: the chosen skin, faded towards a sickly colour as she gets hungrier.
function roomWormColors(mood) {
  const skin = WORM_SKINS[look().skin] || WORM_SKINS.leaf;
  const fade = mood === 'withering' ? 0.75 : mood === 'starving' ? 0.45 : 0;
  if (!fade) return skin;
  const to = WORM.moods[mood];
  return { body: lerpCol(skin.body, to.body, fade), dark: lerpCol(skin.dark, to.dark, fade), light: lerpCol(skin.light, to.light, fade) };
}
