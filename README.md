# Wormiculture

A reading tracker with a pet bookworm, Pageling. The project used to be called Pageling too, so the folder, the GitHub
repositories (`pageling`, `pageling-data`), the shortcuts and the save key still use that name. Leave the save key as it
is: changing it would hide existing books.

**One click:** double-click `Pageling.lnk` (in the folder above this one). It opens Pageling in its own
window, like an app, using your default browser (Chrome/Edge) so your saved progress is the same as
when you open the page normally. Right-click it to pin to the taskbar or Start, or copy it to the Desktop.
If you move the project folder, run `make-shortcut.ps1` (right-click > Run with PowerShell) to remake it.

Or just open `index.html` in a browser. No build step or server needed.
The original single-file version (`../bookworm_tamagotchi.html`) is untouched.

## Three rules this project follows

1. **HTML has no logic.** No `onclick=""`, no `style=""`. Buttons are wired in `js/events.js`.
2. **CSS is the only place UI colours/spacing live.** JS never hard-codes them (canvas code
   reads the CSS variables through `cssVar()`).
3. **Anything you'd want to tweak lives in `js/config/`**, not buried in drawing code.

## "I want to change…" → edit this

| I want to change… | File |
|---|---|
| Worm colours (any mood), bow, glasses, cheeks, party hat, hibernation blanket | `js/config/worm-look.js` |
| Room colours (sofa, walls, rug, plants, tea cup…) | `js/config/palette.js` |
| What the worm says, mood labels, the "BOOK DONE!" banner text | `js/config/text.js` |
| The tutorial: what she says and points at | `TOUR` in `js/config/text.js` (how it works: `js/room/tour.js`) |
| Toast / speech-bubble duration, celebration length + confetti, save key | `js/config/settings.js` |
| The sky colours across the day (sunrise, sunset…) | `js/config/sky.js` |
| App colours, fonts, spacing, tooltip look | `css/styles.css` |
| Where furniture / the worm / the finished-books shelf sit, draw order | `js/pixel/scene.js` |
| The shape of the worm sprite or her book | `js/pixel/worm.js` |
| Plants on the windowsill, picture frames (text-art you can edit) | `js/pixel/wall-decor.js` |
| What colour each new book gets | `BOOK_COLORS` in `js/config/palette.js` |
| The pet chinchilla: her look, her day (eat / drink / sleep / sofa), where she can walk | `js/pixel/pet.js` |
| The pet's bed, food bowl and water bottle, and where they stand | `js/pixel/pet-things.js` |
| The party hat, the cake | `js/pixel/worm.js`, `js/pixel/furniture.js` |
| The page-turning animation (how often, how fast) | `js/pixel/page-flip.js` |
| The wall calendar (colour thresholds, position, "DUE" label) | `js/pixel/calendar-wall.js` |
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
| The wall calendar ("DUE N" card, picks the soonest urgent book) | `js/pixel/calendar-wall.js` |
| The HTML Deadlines panel (month grid + pace list) — **disabled**, see below | `js/calendar.js` |
| Panels, lists, DOM updates (`render()`) | `js/ui.js` |
| A button does nothing / wrong thing | `js/events.js` (find its id) |
| Toast pop-up | `js/toast.js` |
| Pixel drawing primitives, the main pixel font, glows | `js/pixel/engine.js` |
| Sun / stars / window | `js/pixel/sky-window.js` |
| The moon and its phase (real, from today's date; north/south flip) | `js/pixel/moon.js`, `MOON_HEMISPHERE` in `js/config/settings.js` |
| Room shell, posters, both bookshelves (reading + finished), plants, lantern, candles | `js/pixel/room.js` |
| Rug, sofa, coffee table, floor plant, dresser | `js/pixel/furniture.js` |
| "Finished a book" celebration (confetti + banner) | `js/pixel/celebration.js` |
| Book hover tooltip, worm speech bubble, click-the-worm | `js/interaction.js` |
| What the book info box says (both pages) | `bookTipHtml` in `js/ui.js` (the new room's hovering is in `js/room/ui.js`) |
| Start-up + animation loop | `js/main.js` |

## Load order (in `index.html`)

Plain `<script>` tags, not ES modules, so it still works from `file://`.
Config first (no dependencies), then app logic, then the pixel scene (incl. celebration), then interaction,
then `events.js` and `main.js`, which run code at load time and so come last.
Each file's header comment lists what it depends on.

## Differences from the original

- **Fixed:** `toastTimer` was never declared, so every `toast()` call threw a ReferenceError.
- **Finished-books shelf moved.** It used to sit behind the dresser, so finished books were
  hidden (and hovering the dresser showed a book tooltip). It's now a two-tier bookcase in the
  empty wall between the sofa and the dresser: holds 10, extras show as "+N". The stray
  "SHELF" label over the left bookshelf is gone.
- **No more popup.** Finishing a book now celebrates *in the pixel scene*: Pageling wears a party
  hat and hops, a cake appears on the coffee table, pixel confetti falls, and a "BOOK DONE!"
  banner shows the title. Lasts `PARTY.ms` (settings.js); click the scene to end it early.
  (The original popup also crashed because `wormSegment` / `drawCatEyeGlasses` never existed.)
- **Pixel font:** added digits and `- , ? : +`, and fixed the "N" glyph, which looked like an "M".
- **Decoupled:** the tea cup's flower used the worm's bow colour; it now has its own palette entry.
- **Tiny visual change:** the starving worm's under-eye bags now use that mood's dark colour.
- **Fresh start.** No demo books, streak and best streak are 0. The save key is now `pageling_v3`,
  so any older browser data is ignored (not deleted; set the key back to `pageling_v2` to see it).
- **Sky fixed.** The window was solid brown at almost every hour: `lerpCol()` returned `rgb()` strings
  and the sunrise/sunset code fed them back into it, producing NaN colours that the canvas ignored.
  `lerpCol` now returns hex, and the sky is a table of colour stops in `js/config/sky.js`
  (orange sunrise and sunset). The moon also never drew (a bad bounds check); it does now.
- **Active book is in the worm's hands.** It's removed from the shelf, and hovering it shows its stats.
  No active book = she reads nothing. Picking a book in the "Feed Pageling" dropdown makes it active.
- Worm's bow and glasses are purple (`js/config/worm-look.js`).
- **Each book has its own colour** (blue, red, green...). It's the book's shelf spine, the cover of the
  book in the worm's hands, and the swatch in the book list. The book in her hands is drawn from behind
  like a real book: plain back cover on the left, title on the front cover (right half) in the same
  smooth font as the worm's speech bubbles (`drawBookTitle` in `js/pixel/worm.js`), wrapped to 3 lines (long words
  hyphenated, very long titles end in "…"); hover it for stats.
- **The plushie is a pet.** The little chinchilla-like plushie now lives in the room (`js/pixel/pet.js`). She has a
  little day of her own: she wanders, eats her leafy greens, has a drink from her water bottle, sleeps in her
  fluffy bed, and hops up onto the sofa to sit or nap. Every time you open the app she starts somewhere random
  (maybe asleep). Floor objects are drawn back-to-front so she walks behind/in front of them correctly.
- **The coffee table** now only has the tea on it (the cake still appears there during a celebration).
- **Hunger fixed.** The old check only ran when the app opened, never for a worm that had
  never been fed, re-applied itself on every reopen, used the UTC date (so a South African "day" flipped at
  2am), and left the streak showing after a missed day. Now `checkHunger()` (mood.js) counts each fully-passed
  unfed day exactly once, also at midnight while the app is open, and resets the streak. How hard it hits is
  `HUNGER.stepsPerMissedDay` in `config/settings.js` (now 1: a missed day = hungry). Counting starts on
  `FIRST_DAY` (day 1, set in the same file); she starts out happy.
- **The moon shows the real phase for today's date** (`js/pixel/moon.js`), drawn the Southern-Hemisphere way round
  (set `MOON_HEMISPHERE` in `config/settings.js`). Hover the moon to see the phase name and how much is lit.
- **Page flipping.** She turns a page every 5-10 seconds, and flips a quick burst when you log pages (one turn
  per ~10 pages, up to 6). Seen from behind, it's a paper flap arcing over the top of the book (`js/pixel/page-flip.js`).
- **Pixel font is variable-width** so "N" and "W" are readable; `textWidth()` / `fitText()` measure text.
- **Windowsill plants and three picture frames** (`js/pixel/wall-decor.js`). The landscape picture that
  used to be hidden behind the dresser's mushroom lamp now hangs on the wall.
- **Books are editable.** Every book has a ✎ button: change its title, total pages, pages read so far,
  leisure/urgent (with daily goal + deadline) and colour. The "+ Add book" form is the same form (you can
  also say how much you've already read). Renaming updates the reading log; a finished book has
  "Mark unfinished" to undo an accidental "Done!".
- The painting above the sofa is an apple with a worm peeking out of it (`POSTER_APPLE` in `js/pixel/wall-decor.js`).
- **Reading log is editable.** Each entry has ✎ (fix the page count) and ✕ (delete). This also corrects
  the book's "pages read", and if you change *today's* logs so today's goals are no longer met, Pageling is
  un-fed and the streak/mood go back (and re-fed if you raise it again). Older days' streaks aren't recomputed.
- **Bookshelf top:** just a rainbow of candles (`CANDLE_COLORS` in `js/config/palette.js`). Glows from the
  candles, lantern and mushroom lamp are now soft round glows instead of boxy translucent rectangles.
- **Fixed: editing "pages read" up didn't log anything.** Raising it in the edit form (or when adding a
  book with some already read) now adds the increase to the reading log, same as the "Log pages" button —
  it can feed Pageling and shows up in Reading log and Stats. Lowering it (a correction) doesn't add a
  negative entry.
- **A calendar hangs on the wall, right of the window** (`js/pixel/calendar-wall.js`): a torn-page card
  reading "DUE N" for whichever urgent book is due soonest — green if there's a few days' room, amber
  inside 3 days, red at 1 day or overdue (shows "!"), a quiet "DUE --" when nothing's urgent. Hover it for
  the exact book and date. Picks the single most pressing deadline across ALL your urgent books, so you
  always see the one that matters most.
  (There's also an HTML "Deadlines" panel — a month grid + a pace list for every urgent book — built
  first, then disabled in favour of this: it's commented out in `index.html`/`events.js`/`ui.js`, code
  kept in `js/calendar.js` in case it's wanted later; see that file's header for how to bring it back.)
- **Urgent goals are now checked against the deadline (`js/books.js`).** `effectiveDailyGoal()` is
  `max(your daily goal, pages left ÷ days left)` — a goal too low to make the deadline (200pp due
  tomorrow, goal only 100/day) is bumped up automatically, shown in the pace-warn strip, the shelf
  sub-line and the hover tooltip. It recalculates live, so it drops as you read — log a big session and
  the bumped number comes back down (or the warning disappears) right away, same as everywhere else in
  the app. Only the internal "have I read enough today to feed Pageling" check (and today's tally) uses a
  separate, fixed-for-the-day version of this number (`feedTargetToday()`) — without that one exception,
  reading half of a same-day deadline's pages would look like the *whole* day's requirement was met,
  because the live number would shrink to chase whatever you'd just logged.
- **"Feed Pageling" can log either way.** A "Pages read" / "Up to page" toggle above the pages field
  (`js/reading.js`, `setLogMode()`) — "Pages read" is the original behaviour (how many pages this
  session); "Up to page" takes the page number you've reached and works out the difference from the
  book's current progress itself, with a reminder ("You're on page 95 of 500") so you don't have to
  remember. Typing a page number you've already passed is rejected with no log entry made; typing past
  the book's last page just finishes it. The choice is remembered between sessions.
- **Fixed: clicking "Done!" didn't log the pages that got you there.** It just set pages-read straight
  to the total, same as the original — nothing went in the reading log, nothing in Stats, and it couldn't
  feed Pageling. `finishBook()` now logs the gap between where you were and the last page as read today,
  same rule as raising "pages read" in the edit form (`js/books.js`). A book you'd already fully logged
  (e.g. via "Log pages") isn't double-counted — the gap is 0, so nothing new is added.
- **Fixed: the sunrise/sunset sun looked cut in half.** Its pixel shape was one row short of the round
  midday sun's — missing its bottom cap — so it read as a broken circle. It's now the same complete,
  symmetric shape (`drawPixelSun()` in `js/pixel/sky-window.js`), and while it's low in the sky (the
  hours it used to look broken) a small rolling-hills horizon sits at the bottom of the window, so the
  sun visibly rests on the hills instead of floating with a chunk missing.
- **She hibernates instead of withering when there's genuinely nothing to read for.** Setting the daily
  leisure goal to 0 (with no urgent book either) used to still make her hungrier every day, for a goal
  that no longer existed. Now `isHibernating()` (`js/quota.js`) checks for that — no urgent book with a
  daily goal, and no leisure quota in effect — and while it's true she's asleep under a blanket instead
  (`drawWormHibernating()` in `js/pixel/worm.js`): no book in her hands, a sleep mask on in place of her
  glasses, a night cap in place of her bow, little z's. The status bar says "hibernating 💤". Entering/
  leaving happens the instant it becomes true, not just on the
  next day's check (`renderMood()` in `js/ui.js`), and the streak is simply frozen while she sleeps
  — neither broken nor growing. She wakes the moment a goal applies again: an urgent book gets a daily
  goal, or the leisure quota is raised *and* there's an unfinished leisure book to apply it to (a quota
  with nothing to read toward it still means hibernating). A nice side effect: a brand-new install with
  no books added yet hibernates too, instead of withering before you've even started.
- **Hibernate button.** For trips: "💤 Hibernate" under the daily leisure goal puts her to sleep by hand, even with
  goals set, until you press "☀️ Wake up" (`toggleHibernate()` in `js/books.js`).
- **Books can have an author** (optional, in the add/edit form), shown small under the title on the cover.
- **Fixed: hibernating reset the streak.** The first feeding after a sleep of a day or more restarted it at 1.
  Now only a missed day ends a streak (`checkHunger()`), and days asleep don't count as missed.
- **Fixed: hibernating cured her instantly.** Her mood is now frozen while she sleeps, so she wakes as hungry
  as she was before.
- **Fixed: "Pages read" could log past the last page.** It now stops at the end of the book, like "Up to page".
- **Fixed: "Mark unfinished" left the pages "Done!" had logged.** It now removes that log entry, puts the book
  back to where you were, and un-feeds her if today's goals are no longer met. (Books finished before this fix
  stay at their last page; set how far you got and delete the log entry by hand.)
- Everything else behaves the same as the original.

## The new room (`room.html`)

A second page with a new look, based on a hand-drawn sketch and made to fit a phone. It shares its save and all
its logic (`state`, `books`, `quota`, `reading`...) with the classic page, so you can switch between them freely.

| I want to change… | File |
|---|---|
| Room themes, worm, bow tie and glasses colours (add a row = a new choice) | `js/room/looks.js` |
| What new things cost in petals | `js/config/shop.js` |
| The gallery, and the paintings and things to buy (add a row = a new one) | `js/room/decor.js` |
| Real break or fake hibernation (she only wakes happy after a real one) | `REAL_BREAK_DAYS` in `js/config/settings.js`; `wasRealBreak` in `js/mood.js` |
| How many petals everyone starts with | `START_PETALS` in `js/config/shop.js` |
| How petals are earned and counted | `js/petals.js` |
| The "Hibernating" sign | `drawHibernatingSign` in `js/room/draw-worm.js` |
| The hand-drawn art: originals, and the layers cut from them | `art/originals/`, `art/layers/` (positions: `js/room/art-layers.js`) |
| Laptop layout (room left, pinboard right) | `fitRoom` in `js/room/ui.js`, `.wide` in `css/room.css` |
| Lettuce and water running out | `wellFed` in `js/room/draw-pet.js` (no lettuce when starving, no water when withering) |
| The layout the room copies | `art/originals/reference.png` (positions: `js/room/layout.js`) |
| How crayon shapes look (outlines, scribbles, specks) | `js/room/crayon.js` |
| Where everything stands to begin with | `js/room/layout.js` (the pet's spots: `js/room/pet-room.js`) |
| What can be moved, and how far ("Move furniture") | `js/room/furniture.js` (cushions and plants are the "small things", which can go anywhere); the dragging is in `js/room/arrange.js` |
| Awning, window, bookcases, wall items, sofa, rug | `js/room/draw-room.js` |
| The worm, her faces, her book, the blanket and hats | `js/room/draw-worm.js` |
| The pet, the sheep, the bowl and bottle | `js/room/draw-pet.js` |
| Door, chest, palette, cloud, petal, the pin and the two papers on the pinboard | the pictures in `art/ui/`, placed by `room.html` and `css/room.css` (pin colours: `--dye`) |
| Books on the shelves | `art/layers/spine.webp` (dyed each book's colour) and `spine-bands.webp`, placed by `drawBookcase` in `js/room/draw-room.js` |
| The worm's name and pronouns | `WORM_NAME` and `GENDERS` in `js/config/text.js`; chosen by clicking the worm (`openWormSheet` in `js/room/ui.js`), saved in `S.look.name` and `S.look.gender` |
| Laptop: the gallery on the pinboard | `fitRoom` in `js/room/ui.js` decides when (class `both`); `paintGalleryPicture` in `js/room/scene.js`; the layout is in `css/room.css` |
| Your own picture outside the window | `drawViewPicture` in `js/room/draw-room.js`; picked in the Paint sheet, kept in the save (`S.look.view`), never in this public folder |
| Little pictures in the shop | `js/room/icons.js` |
| Sync and backup sheet | `js/room/sync-ui.js` |
| Which GitHub repository keeps the save | `js/sync/config.js` (steps: `SYNC-SETUP.md`) |
| How two devices' changes are combined | `js/sync/merge.js` |
| When syncing happens, offline handling | `js/sync/sync.js` |
| Talking to GitHub | `js/sync/github.js` |
| What the website's plain address opens | `js/hosted.js` |
| Name and icon on a phone's home screen | `manifest.webmanifest`, `art/icon-*.png` |
| What each thing does when tapped, chest, badges, sheets | `js/room/ui.js` |
| Order things are drawn in, the tea and cake, the party, animation speed | `js/room/scene.js` |
| Card, sheets, spacing | `css/room.css` |
| The handwriting font | `fonts/handwriting.woff` (our own handwriting, enlarged by a quarter and set a little closer); used through `--hand` in `css/room.css` and `HAND_FONT` in `js/room/crayon.js` |

- The look is saved in `S.look`. Badges (in Stats) are worked out from the reading log and streak; nothing extra is saved.
- **Petals:** once every goal for today is met, each page past them is a petal. `S.petalDays` keeps the petals of each day and
  `S.owned` what was bought and its price; the balance is always worked out from the two. Pages entered as "read so far"
  while adding a book don't count (`catchUp`).
- **On hold:** the chest keeps books you've put away, in `S.chest` (`putInChest` / `takeFromChest` in `js/books.js`).
  They're out of `S.books`, so they set no goals and cause no hunger. The classic page doesn't show them.
- **Rooms:** the living room and the gallery (`goTo` in `js/room/decor.js`). Each thing you buy can be in either, or put away.
  Later, hibernating will send Pageling to sleep in a bedroom.
- Tapping a thing in the drawing works through invisible buttons laid over it (`HOTSPOTS` in `js/room/ui.js`).
- The Deadlines sheet uses `js/calendar.js`, which is still switched off on the classic page.
