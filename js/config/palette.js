/* ══════════════════════════════════════════════
   BOOK COLOURS — the palettes in the Paint sheet, 12 colours each. The chosen one is saved in S.look.books.
   Used for a book's spine on the shelf, the cover in the worm's hands, and the swatch in the lists.
   (A book remembers its place in the list, 0 to 11, so another palette recolours the whole shelf at once.
   Change colours freely, but keep 12. A book with a colour of its own has that saved as book.color instead.)
══════════════════════════════════════════════ */

const BOOK_PALETTES = {
  storybook: { name: 'Storybook', colors: ['#2a4a8a', '#c0392b', '#2a6a3a', '#6a3a8a', '#8a6a2a', '#3a6a8a', '#d9822b', '#1f8a86', '#b8437a', '#5a4632', '#7d8f2e', '#4a4f5c'] },
  classics:  { name: 'Classics',  colors: ['#1b2c52', '#64161f', '#1c3d29', '#38204a', '#5a3a1c', '#1d444c', '#7c561a', '#4a1630', '#2b2b30', '#3e4a20', '#6e301c', '#2a3e6a'] },
  pastel:    { name: 'Pastel',    colors: ['#9fbff0', '#f59fab', '#a8dba6', '#c6a8ee', '#f7dc8c', '#9cdde2', '#fabd94', '#f5a9d2', '#c3c8da', '#cfe08c', '#e5b79c', '#93d8bd'] },
  autumn:    { name: 'Autumn',    colors: ['#8c2f1b', '#d2691e', '#6b7a2a', '#7a3048', '#e0a526', '#4f5d3a', '#b5482a', '#5b3a24', '#c98a3c', '#94392f', '#a5742a', '#3f4a3c'] },
  seaside:   { name: 'Seaside',   colors: ['#1f5f8b', '#ff7f6b', '#2fa39a', '#5b7fc7', '#f2c86b', '#7cc6dd', '#f4a582', '#14506a', '#e8dcc0', '#4fb98f', '#d95f5f', '#a9bfd0'] },
  sweets:    { name: 'Sweet shop', colors: ['#3f8cff', '#ff4f6d', '#35c46a', '#a259ff', '#ffc52e', '#20c5d6', '#ff8a2b', '#ff5fb8', '#7c6cff', '#a4d62c', '#ff7f7f', '#12b39a'] },
};
