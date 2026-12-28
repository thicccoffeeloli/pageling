/* ══════════════════════════════════════════════
   WORM LOOK — every colour Pageling is drawn with. THE place to restyle the worm.
   Used by: pixel/worm.js (sofa sprite, incl. the party hat).
   Depends on: (nothing)
══════════════════════════════════════════════ */

const WORM = {
  // Skin colours per mood.  body = main fill, dark = outline/shadow, light = highlight.
  // Want a blue worm? Change the three colours in `happy` and `hungry`.
  moods: {
    happy:     { body: '#7aaa40', dark: '#4a7a18', light: '#a8d460' },
    hungry:    { body: '#7aaa40', dark: '#4a7a18', light: '#a8d460' },
    starving:  { body: '#a89830', dark: '#706810', light: '#c8b848' },
    withering: { body: '#888060', dark: '#606040', light: '#aaa880' },
  },

  // Face
  eye:       '#1a1a0a',
  eyeShine:  '#ffffff',
  headShine: '#f5f5f0',                 // little white dot on the forehead (pixel sprite)
  cheeks:    'rgba(240,130,130,0.40)',

  // Accessories
  bow:     { light: '#b98ae8', dark: '#7d4cb8' },       // purple
  glasses: { frame: '#7d4cb8', lens: '#e2d4f7' },       // purple frames, lavender lenses

  // Party hat (worn during the in-scene celebration)
  hat: { cone: '#f0a832', stripe: '#c0392b', pompom: '#c0392b', brim: '#9b2335' },

  // Blanket, night cap and sleep mask she hibernates in when there's no reading goal set at all
  // (pixel/worm.js, drawWormHibernating — see isHibernating() in quota.js).
  blanket:  { fill: '#e8c9a0', light: '#f3ddbb', dark: '#cda87a', stitch: '#b8835a' },
  nightcap: { fill: '#6a5a9a', light: '#8e7ec0', dark: '#4a3d72', pompom: '#f3eadb' },
  mask:     { band: '#4a3d72', light: '#6a5a9a' },
};

// Colours for the current mood. Unknown moods fall back to "happy".
function wormColors(mood) {
  return WORM.moods[mood] || WORM.moods.happy;
}
