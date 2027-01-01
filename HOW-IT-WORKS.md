# How Wormiculture works

A tour of the code for when you want to look inside. You don't need to know how to program to follow it.
To find the file for one particular thing, use the tables in [README.md](README.md) instead.

**Contents**

1. [The big picture](#1-the-big-picture)
2. [The folders](#2-the-folders)
3. [What happens when you open the app](#3-what-happens-when-you-open-the-app)
4. [What happens when you log pages](#4-what-happens-when-you-log-pages)
5. [Your save](#5-your-save)
6. [How the room is drawn](#6-how-the-room-is-drawn)
7. [Tapping, and the pop-ups](#7-tapping-and-the-pop-ups)
8. [How your drawings become borders and papers](#8-how-your-drawings-become-borders-and-papers)
9. [Syncing](#9-syncing)
10. [Making changes](#10-making-changes)
11. [Backups, and going back](#11-backups-and-going-back)
12. [Word list](#12-word-list)

---

## 1. The big picture

Wormiculture is a web page. There's no server and nothing to install: a browser opens `room.html` and does the rest.
A web page is made of three things:

| | What it does | Where |
|---|---|---|
| **HTML** | What is on the page: buttons, boxes, pop-ups | `room.html` |
| **CSS** | How those look: colours, sizes, borders | `css/room.css` |
| **JavaScript** | What happens: counting pages, moods, drawing the room | `js/` |

Everything in the app follows one circle:

```
  you do something  →  S changes  →  save()  →  render()
  (tap Log)            (the data)    (keep it)   (show it)
```

**`S` is the most important thing to know.** It's one object that holds everything the app remembers: books, reading log,
mood, streak, petals, colours. Nothing on the screen is remembered anywhere else. The screen is always worked out from `S`,
so if something looks wrong, either `S` is wrong or the drawing of it is.

## 2. The folders

```
pageling/
├─ index.html          only sends you to room.html
├─ room.html           the page itself
├─ css/
│  ├─ room.css         how everything looks
│  └─ shapes.css       your drawn line, as a stencil
├─ js/
│  ├─ config/          things to tweak: words, colours, prices, numbers. Start here!
│  ├─ (loose files)    the reading tracker: books, log, mood, goals, petals
│  ├─ room/            the room: drawing it, tapping it, the pet, the shop
│  ├─ sync/            sharing the save between your devices
│  └─ main.js          starts everything
├─ art/
│  ├─ originals/       your drawings, as you made them. The app never loads these
│  ├─ layers/          the pieces cut from them that the room uses
│  ├─ ui/              papers, frames, icons and pins
│  └─ view/            the hills outside the window
├─ fonts/              your two handwritings
├─ README.md           "I want to change..." tables
├─ HOW-IT-WORKS.md     this file
└─ SYNC-SETUP.md       connecting a new device
```

Every `.js` file starts with a comment that says what it's for and which other files it needs. Reading only those comments
is a good way to get to know the project.

A few files are worth reading first, because they're short and make sense by themselves:

1. `js/config/text.js`: everything the worm says
2. `js/state.js`: what `S` looks like
3. `js/reading.js`: what the Log button does
4. `js/mood.js`: how she gets hungry

## 3. What happens when you open the app

1. The browser reads `room.html` from top to bottom. At the end is a list of `<script>` lines, one for each JavaScript file.
   **Their order matters:** a file can only use something straight away if it was loaded before. `config/` comes first and `main.js` last.
2. `state.js` takes your save out of the browser and puts it in `S`. No save yet? Then it starts with `defaultState()`.
3. `room/art-layers.js` starts loading the drawings. The ones that are rarely needed (party hat, withered worm) wait until the room is up.
4. `main.js` checks which days have passed and makes her hungrier if needed (`checkHunger`).
5. `main.js` calls `render()` to fill in the page, and starts the animation (`animate`).
6. Once the drawings are in, the room appears. If some are slow, it opens after 6 seconds without them and they pop in later.

While it's open, `main.js` looks every minute whether midnight has passed.

## 4. What happens when you log pages

You type 20 and press **Log**. Here is the whole trip:

1. `js/events.js` connects the button to a function: `$('log-btn').addEventListener('click', logReading)`.
2. `logReading` in `js/reading.js` works out where you are in the book, adds a line to `S.logs` and raises the book's `pagesRead`.
3. `feedIfQuotaMet` asks `quotaMet` (`js/quota.js`) whether today's goals are done. If so: her mood goes up a step and the streak gets one longer.
   It also remembers how things were before, so deleting the log can undo it.
4. `save()` counts today's petals (`js/petals.js`), writes `S` to the browser, and lets the syncing know something changed.
5. `render()` updates the page, and the room is painted again.
6. She flips a few pages (`js/room/page-flip.js`) and a message pops up (`js/toast.js`).

Almost everything else you can press works the same way: find the button in `events.js` or `room/ui.js`, and follow the function it calls.

### The rules, in short

- **Fed** = every urgent book's goal and the leisure goal for today are met.
- **Hungry** = a whole day went by without being fed. Each missed day is one step: happy, hungry, starving, withering.
  Feeding her brings her back one step a day.
- **Asleep** = you pressed Hibernate, or there is nothing to read. Asleep, she doesn't get hungrier.
  Before your first book, and during the tour, she looks awake so she can say hello.
  The chinchilla stays with someone else until she wakes up.
  After a break of 3 days or more without opening the app she wakes up happy; after less, she wakes up as she was.
- **Petals** = pages past today's goal. Your balance is never saved as a number. It's worked out each time from what you
  earned and what you bought, so it can't get out of step.

## 5. Your save

Your save is in the browser on each device (in its "localStorage", under the name `pageling_v3`).
**It is not in this folder.** Copying the folder does not copy your books; Sync > Save a backup does.

To look at it, open the app on a laptop, press F12, choose **Console**, type `S` and press Enter. The main parts:

| In `S` | What it is |
|---|---|
| `books` | The books on your shelves: title, pages, pages read, urgent or leisure, deadline, finished or not |
| `chest` | Books on hold |
| `logs` | The reading log, one line each time you log |
| `activeBookId` | The book she's holding |
| `mood`, `streak`, `bestStreak`, `lastFedDate` | How she's doing |
| `hibernating`, `hibernateDays` | Whether you put her to sleep, and which days you opened the app since |
| `leisureQuota` | The daily goal for leisure books |
| `petalDays`, `owned` | Petals earned on each day, and what you bought |
| `notes` | The notepad |
| `look` | Everything you chose: room, colours, her name, where the furniture and notes are |

Dates are always written like `2026-12-31`, in your own time zone.

Never rename `STORAGE_KEY` in `js/config/settings.js`. Your books would still exist, but the app would look for them in the wrong place.

## 6. How the room is drawn

The room is one picture, painted by JavaScript on a `<canvas>`, a blank sheet in the page. There are two sizes to know:

- **Drawing units:** 1800 × 1980, the size you drew the room at. Used for the drawings.
- **Art pixels:** 180 × 198, exactly ten times smaller. Used for where things stand and where you can tap.

These files work together:

| File in `js/room/` | Its job |
|---|---|
| `art-layers.js` | The list of drawings, where each sits in the room, and recolouring them |
| `crayon.js` | The basic tools: lines, shapes, writing, scribbled shading |
| `layout.js`, `furniture.js` | Where everything stands, and how far it may be moved |
| `sky.js` | Everything outside the window. The moon has its real phase |
| `draw-room.js` | Things that keep still: walls, shelves, the calendar, the rug |
| `draw-worm.js`, `draw-pet.js` | The worm; the chinchilla and the sheep |
| `scene.js` | Puts it all together, 24 times a second |

**Three tricks keep it smooth**, because painting everything 24 times a second would tire out a phone:

1. **The still parts are painted once** and kept as one ready-made picture (`paintStillParts`). They're only painted again after a change.
2. **Every drawing is a "sticker"** (`sticker` in `crayon.js`): it's resized and coloured once, then only moved around.
3. **Things only redraw if they changed.** The gallery on a laptop and the little pictures in the shop work like this.

**Colours:** you drew the worm green. For another colour, `artLayer` lays a see-through colour over the drawing, so your lines and shading stay.

**What's in front:** things on the floor are painted from the back of the room to the front. Each has a number called `feet`, the height
in the picture where it touches the floor. Lower in the picture means closer to you, so it's painted later.

## 7. Tapping, and the pop-ups

You can't tap a painting, so invisible buttons lie on top of it. They're in the `HOTSPOTS` list in `js/room/ui.js`: a name,
a place, and what happens. When you move the sofa, its button moves along.

The pop-ups are called **sheets**. Each is a `<dialog>` in `room.html` with a name like `sheet-stats`, and `openSheet('stats')` opens it.
A button with `data-sheet="stats"` does that by itself, without any JavaScript.

`render()` is made of parts. `js/ui.js` has the reading tracker's part. `js/room/ui.js` and `js/room/notepad.js` each wrap their own part around it,
so one call updates everything.

## 8. How your drawings become borders and papers

`css/room.css` is in sections, each with a heading. Three of them use your drawings:

- **PAPER:** which page each note and pop-up uses. A page has to fit any size, so its corners keep their shape while the middle stretches.
  `--page-cut` says how big the corners are.
- **CURVED BOXES:** your curved square, stretched around buttons and cards in the same way.
- **DRAWN SHAPES:** your line, circle, arrows and planks. Your line is used as a stencil: a coloured block is cut out in its shape, so it can be any colour.

Colours used in many places have a name at the top of the file, such as `--ink` and `--amber`. Change them there and they change everywhere.

The fonts are your own handwriting too: `--hand` for headings and the room, `--print` for smaller text. If you type a character
you never drew, it's borrowed from a free font called Patrick Hand.

## 9. Syncing

Your devices never talk to each other. They share one file, `save.json`, in your **private** GitHub repository `pageling-data`.
Each device has a token, a kind of key, which stays in that browser and is never in this folder.

A few seconds after a change, when you come back to the app, and once a minute while it's open, a device:

1. reads the online save,
2. combines it with its own (`js/sync/merge.js`),
3. writes the result back.

Combining is the clever part. Each device remembers what the save looked like the last time they agreed, so it can tell what *you* changed here
and what changed elsewhere. Read 10 pages on your phone and 5 on your laptop, and you get 15.

| File in `js/sync/` | Its job |
|---|---|
| `config.js` | Which repository to use |
| `github.js` | The only file that talks to GitHub |
| `merge.js` | Combining two saves |
| `sync.js` | When to do it, and what to do without a connection |

Friends who use the website have their own save in their own browser. They can't see yours, and yours doesn't reach them.

## 10. Making changes

1. Open the file in a text editor (Notepad works; [VS Code](https://code.visualstudio.com) is free and colours the code).
2. Change something, save, and refresh the page in the browser.
3. Something broke? Press F12 and look at **Console**. A red line tells you the file and line number.

**Trying things safely:** tap the words "Feeding card" five times. A cog appears in the room, where you can try moods, times of day and moon phases
without touching your save.

Good first changes:

| Try this | Where |
|---|---|
| Give her something new to say | Add a line to `WORM_SPEECH` in `js/config/text.js`. Keep the quotes and the comma |
| Make things in the shop cheaper | `PRICES` in `js/config/shop.js` |
| Add a room colour theme | Copy a row of `ROOM_THEMES` in `js/room/looks.js`, then change its name and colours |
| Add book colours | `BOOK_PALETTES` in `js/config/palette.js` |
| Swap a drawing | Replace the file in `art/layers/` with one of the same name and size, with a see-through background |
| Sell something new | Add the drawing to `art/layers/`, its place to `ART_LAYERS` in `js/room/art-layers.js`, then a row to `DECOR` in `js/room/decor.js` |

Changes on your computer are only yours until they're uploaded. The website is made from the GitHub repository `pageling`:
whatever is pushed there is live a minute or two later. That repository is **public**, so never put a token or anything private in this folder.

## 11. Backups, and going back

There are three separate things, each with its own backup:

| What | Where its backup is |
|---|---|
| The app as it was before the tidy-up | `Wormiculture backup 2026-12-31.zip`, in the `backups` folder next to this one |
| Every version of the app since it went on GitHub | Git, the history inside this folder. The version in the zip is marked `v1.0` |
| Your books | Sync > **Save a backup** in the app. If you sync, also the history of `pageling-data` on GitHub |

**To use the zip:** unzip it somewhere new and open `room.html` in its `pageling` folder.

**To look at an old version with Git:** open a terminal in this folder and type `git checkout v1.0`. To come back: `git checkout main`.
Do this only when you have no unsaved changes of your own.

## 12. Word list

| Word | Meaning |
|---|---|
| **Function** | A named piece of code that does one thing, like `logReading` |
| **`S`** | The object with everything the app remembers. Short for "state" |
| **`save()`** | Writes `S` to the browser, and lets syncing know |
| **`render()`** | Makes the screen match `S` |
| **`$('name')`** | Finds the thing on the page with that id. `id="log-btn"` in the HTML is `$('log-btn')` in JavaScript |
| **`const`, `let`** | Give something a name. `const` can't be pointed at something else later, `let` can |
| **`=>`** | A short way to write a function |
| **Canvas** | The blank sheet the room is painted on |
| **Layer** | One cut-out drawing |
| **Sticker** | A drawing kept ready-made, at the right size and colour |
| **Sheet** | A pop-up |
| **Hotspot** | An invisible button over the room |
| **Repository** | A project folder on GitHub, with its whole history |
| **Commit** | One saved step in that history |
| **Push** | Uploading your commits to GitHub |
| **Token** | A key that lets a device open your private repository |
| **Pageling** | The app's old name, and the worm's name until you give another. It lives on in file names and in the save |
