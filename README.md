# Wormiculture

A reading tracker with a pet bookworm, Pageling. The project used to be called Pageling too, so the folder, the GitHub
repositories (`pageling`, `pageling-data`), the shortcuts and the save key still use that name. Leave the save key as it
is: changing it would hide existing books.

**New here, or want to understand the code?** Start with [HOW-IT-WORKS.md](HOW-IT-WORKS.md). This file is for looking things up.

**One click:** double-click `Pageling.lnk` (in the folder above this one). It opens Pageling in its own
window, like an app, using your default browser (Chrome/Edge) so your saved progress is the same as
when you open the page normally. Right-click it to pin to the taskbar or Start, or copy it to the Desktop.
If you move the project folder, run `make-shortcut.ps1` (right-click > Run with PowerShell) to remake it.

Or just open `room.html` in a browser (`index.html` only sends you there). No build step or server needed.

## Three rules this project follows

1. **HTML has no logic.** No `onclick=""`, no `style=""`. Buttons are wired in `js/events.js` and `js/room/ui.js`.
2. **CSS is the only place UI colours/spacing live.** JS never hard-codes them (the drawings' own colours are in `js/room/looks.js`).
3. **Anything you'd want to tweak lives in `js/config/`**, not buried in drawing code.

## "I want to change…" → edit this

| I want to change… | File |
|---|---|
| Book colours: the palettes (12 colours each), or add another | `BOOK_PALETTES` in `js/config/palette.js` |
| What the worm says, mood labels, the "Book done!" banner | `js/config/text.js` |
| The tutorial: what she says and points at | `TOUR` in `js/config/text.js` (how it works: `js/room/tour.js`) |
| Toast / speech-bubble duration, celebration length + confetti, save key | `js/config/settings.js` |
| The sky colours across the day (sunrise, sunset…) | `js/config/sky.js` |
| Which colour a book gets (palette, or its own) | `bookColor`, `pickBookColor` in `js/books.js` |
| The chinchilla: her day (eat / drink / sleep / sofa), where she can walk and where she stands | `js/room/pet.js` |
| When the chinchilla is away (while the worm hibernates) | `_pet = null` in `js/room/scene.js` |
| The page-turning animation (how often, how fast) | `js/room/page-flip.js` |
| Deadline pace maths (`effectiveDailyGoal`, `pagesBehindSchedule`, `catchUpPace`) | `js/books.js` |

## Where to look when something breaks

| Symptom | File |
|---|---|
| Saved data wrong, streak wrong, localStorage | `js/state.js` |
| Mood not getting hungrier / recovering | `js/mood.js` |
| "Daily goal met?" logic, tally rows, `isHibernating()` | `js/quota.js` |
| Stats panel numbers | `js/stats.js` |
| "Log pages" button, "Pages read"/"Up to page" mode, the rules for feeding Pageling | `js/reading.js` |
| Fixing / deleting reading-log entries | `js/logs.js` |
| Add / edit / finish / remove book, deadline pace maths | `js/books.js` |
| The Deadlines sheet (month grid + pace list) | `js/calendar.js` |
| Panels, lists, DOM updates (`render()`) | `js/ui.js` |
| A button does nothing / wrong thing | `js/events.js` (find its id); in the room: `HOTSPOTS` in `js/room/ui.js` |
| Toast pop-up | `js/toast.js` |
| The room is blank, or a drawing is missing | `loadPicture` in `js/room/art-layers.js` (loading, trying again), `repaintEverything` in `js/room/crayon.js` (phones can throw away hidden drawings; then everything is painted again) |
| The sun, moon (real phase, from today's date), stars and hills | `js/room/sky.js`, colours in `js/config/sky.js`, `MOON_HEMISPHERE` in `js/config/settings.js` |
| "Finished a book" celebration (confetti + banner) | `js/room/celebration.js`, `drawParty` in `js/room/scene.js` |
| What the book info box says | `bookTipHtml` in `js/ui.js` (the hovering itself is in `js/room/ui.js`) |
| Start-up + animation loop | `js/main.js` |

## Load order (in `room.html`)

Plain `<script>` tags, not ES modules, so it still works from `file://`.
Config first (no dependencies), then app logic, then the room, then syncing, and `main.js` last.
Each file's header comment lists what it depends on.

## Rules worth remembering

- **Hunger:** `checkHunger()` (`js/mood.js`) counts each fully passed unfed day once, also at midnight while the app is open.
  Only a missed day ends a streak. Days asleep don't count, and her mood is frozen while she sleeps.
- **Hibernating by itself:** with no urgent book with a daily goal and no leisure goal that applies, there's nothing to be hungry for, so she sleeps.
  She still looks awake for someone new (no books yet) and during the tour: `isNewHere()` and `looksAsleep()` in `js/quota.js`.
- **Urgent goals:** `effectiveDailyGoal()` (`js/books.js`) is the bigger of your daily goal and pages left ÷ days left, worked out live.
  Whether she's been fed uses `feedTargetToday()` instead, which stays the same all day, so it can't shrink while you read.
- **The log is what counts:** raising "pages read" or pressing "Done!" adds the difference to the log. Lowering it doesn't.
  "Mark unfinished" removes the entry "Done!" added. Changing today's log feeds or un-feeds her; older days aren't recalculated.
- Older versions are in git: `v1.0` is the app before the tidy-up of 31 December 2026, `e6942c0` the last one with the pixel-art page.

## The room (`room.html`)

The app itself: hand-drawn, and made to fit both a phone and a laptop.

| I want to change… | File |
|---|---|
| Room themes, worm, bow tie and glasses colours (add a row = a new choice) | `js/room/looks.js` |
| What new things cost in petals | `js/config/shop.js` |
| The gallery, and the paintings and things to buy (add a row = a new one) | `js/room/decor.js` |
| Real break or fake hibernation (she only wakes happy after a real one) | `REAL_BREAK_DAYS` in `js/config/settings.js`; `wasRealBreak` in `js/mood.js` |
| How many petals everyone starts with | `START_PETALS` in `js/config/shop.js` |
| How petals are earned and counted | `js/petals.js` |
| The "Hibernating" note, and the dimmed lights | `drawHibernatingSign` and `dimTheRoom` in `js/room/draw-worm.js` |
| The hand-drawn art: originals, and the layers cut from them | `art/originals/`, `art/layers/` (positions: `js/room/art-layers.js`) |
| Laptop layout (room left, pinboard right) | `fitRoom` in `js/room/ui.js`, `.wide` in `css/room.css` |
| Lettuce and water running out | `wellFed` in `js/room/draw-pet.js` (no lettuce when starving, no water when withering) |
| The layout the room copies | `art/originals/reference.png` (positions: `js/room/layout.js`) |
| How crayon shapes look (outlines, scribbles, specks) | `js/room/crayon.js` |
| Where everything stands to begin with | `js/room/layout.js` (the chinchilla's spots: `js/room/pet.js`) |
| Where the notes and feeding card can hang on the pinboard | `js/room/pins.js` |
| Test mode (moods, or the introduction as a new person sees it, without touching the save; tap "Feeding card" 5 times) | `js/room/dev.js` |
| What can be moved, and how far ("Move things") | `js/room/furniture.js` (cushions and plants are the "small things", which can go anywhere); the dragging is in `js/room/arrange.js` |
| Awning, bookcases, wall items, sofa, rug | `js/room/draw-room.js` |
| The worm, her faces, her book, the party hat and the sleeping cap | `js/room/draw-worm.js` |
| The pet, the sheep, the bowl and bottle | `js/room/draw-pet.js` |
| The pictures on the pinboard, the pin and the feeding card | `art/ui/`, placed by `room.html` and `css/room.css` (pin colours: `--dye`) |
| Which paper each note and pop-up uses | `--page-img` under PAPER in `css/room.css`; the papers are `art/ui/page-*.webp` |
| Lines, circles, arrows, wooden frames | DRAWN SHAPES at the end of `css/room.css`; pictures in `art/ui/`, the line stencil in `css/shapes.css` |
| The outline of every curved box | CURVED BOXES at the end of `css/room.css`; the pictures are `art/ui/frame-*.webp` |
| The cross, tick, pencil, zzz, chick, star, book, warning and mood faces | `js/icons.js`, size and picture under `.ico` in `css/room.css` |
| Books on the shelves | `art/layers/spine.webp` (dyed each book's colour) and `spine-bands.webp`, placed by `drawBookcase` in `js/room/draw-room.js` |
| The worm's name and pronouns | `WORM_NAME` and `GENDERS` in `js/config/text.js`; chosen by clicking the worm (`openWormSheet` in `js/room/ui.js`), saved in `S.look.name` and `S.look.gender` |
| Laptop: the gallery on the pinboard | `fitRoom` in `js/room/ui.js` decides when (class `both`); `paintGalleryPicture` in `js/room/scene.js`; the layout is in `css/room.css` |
| Outside the window | `drawViewPicture` in `js/room/sky.js`: the hills in `art/view/`, or your own picture, picked in the Paint sheet and kept in the save (`S.look.view`), never in this public folder |
| The notepad on the pinboard | `js/room/notepad.js` (saved in `S.notes`), `#notepad-text` in `css/room.css`; its icon is our LOG drawing without the word |
| Little pictures in the shop | `js/room/icons.js` |
| Sync and backup sheet | `js/room/sync-ui.js` |
| Which GitHub repository keeps the save | `js/sync/config.js` (steps: `SYNC-SETUP.md`) |
| How two devices' changes are combined | `js/sync/merge.js` |
| When syncing happens, offline handling | `js/sync/sync.js` |
| Talking to GitHub | `js/sync/github.js` |
| Name and icon on a phone's home screen | `manifest.webmanifest`, `art/icon-*.png` |
| What each thing does when tapped, chest, badges, sheets | `js/room/ui.js` |
| Order things are drawn in, the tea and cake, the party, animation speed | `js/room/scene.js` |
| Card, sheets, spacing | `css/room.css` |
| The handwriting font | `fonts/handwriting.woff` (our own handwriting, enlarged by a quarter and set a little closer); used through `--hand` in `css/room.css` and `HAND_FONT` in `js/room/crayon.js` |
| The neater font for small text | `fonts/print.woff` and `print-bold.woff` (traced from our own letter sheet); used through `--print` in `css/room.css`. Characters they don't have come from Patrick Hand (`_spareFont` in `js/room/ui.js`) |

- The look is saved in `S.look`. Badges (in Stats) are worked out from the reading log and streak; nothing extra is saved.
- **Petals:** once every goal for today is met, each page past them is a petal. `S.petalDays` keeps the petals of each day and
  `S.owned` what was bought and its price; the balance is always worked out from the two. Pages entered as "read so far"
  while adding a book don't count (`catchUp`).
- **On hold:** the chest keeps books you've put away, in `S.chest` (`putInChest` / `takeFromChest` in `js/books.js`).
  They're out of `S.books`, so they set no goals and cause no hunger.
- **Rooms:** the living room and the gallery (`goTo` in `js/room/decor.js`). Each thing you buy can be in either, or put away.
- Tapping a thing in the drawing works through invisible buttons laid over it (`HOTSPOTS` in `js/room/ui.js`).
- The Deadlines sheet uses `js/calendar.js`.
