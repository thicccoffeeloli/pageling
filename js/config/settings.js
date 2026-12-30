/* ══════════════════════════════════════════════
   SETTINGS — numbers and switches, no logic
   Depends on: (nothing)
══════════════════════════════════════════════ */

const STORAGE_KEY = 'pageling_v3';   // localStorage key. Change it to start with a fresh save.

// Pixel scene: logical size in "art pixels", and how many screen pixels each one is drawn as.
const PX = 4;          // scale factor
const PW = window.SCENE_SIZE ? SCENE_SIZE.w : 170;   // logical width  (room.html sets its own, js/room/size.js)
const PH = window.SCENE_SIZE ? SCENE_SIZE.h : 128;   // logical height

const TOAST_MS  = 2600;   // how long the bottom pop-up stays
const SPEECH_MS = 3200;   // how long the worm's speech bubble stays

// The "finished a book" celebration (drawn inside the pixel scene)
const PARTY = {
  ms: 8000,          // how long it lasts (click the scene to end it early)
  count: 60,         // confetti pieces
  colors: ['#f0a832', '#6fcf97', '#c0392b', '#f5edd8', '#4a7c59'],
};

// DAY 1: the first day Pageling counts. From this day on, every day that passes without her being fed
// makes her hungrier. (Change it to start counting again from a different day; she'll start out happy.)
const FIRST_DAY = '2026-09-20';

// How hard a skipped day hits her. Each day that passes without her being fed moves her this many
// steps down (happy > hungry > starving > withering). 1 = one missed day makes her "hungry" (3 missed
// days to wither), 2 = harsh (one missed day = starving), 3 = brutal. Feeding her only brings her back
// up ONE step per day.
const HUNGER = { stepsPerMissedDay: 1 };

// Hibernating with the button. A real break = the app wasn't opened for MORE than this many days in a row
// while she slept: she wakes up happy. Anything shorter, and she wakes just as hungry as she fell asleep.
const REAL_BREAK_DAYS = 3;

// Which way round the moon looks. The real moon looks flipped between the two halves of the world:
// 'south' (e.g. South Africa, Australia) or 'north' (e.g. Europe, the US).
const MOON_HEMISPHERE = 'south';
