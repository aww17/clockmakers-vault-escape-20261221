# The Clockmaker's Vault — Escape Room

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/aww17/clockmakers-vault-escape-20261221/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/aww17/clockmakers-vault-escape-20261221/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

A point-and-click escape room in a single frame, built for the
[make.fun best escape room game competition](https://make.fun/c/best-escape-room-game-20261221-1600).

You are locked in the clockmaker's vault. The door carries three locks — a
heavy padlock on a chain, a four-figure keypad, and a three-wheel dial — and
every answer is already in the room, hidden in plain sight. Lift the rug,
open the desk drawer, read the torn note, then read the room itself: gilt
figures ringed in brass on the book spines, a grandfather clock stopped at
7:25, and an iron key sleeping where the pendulum swings. Chain the clues in
order, keep what you find in the inventory bar, and walk out.

Warm lamplight, wood and brass, a swinging pendulum, dust in the light, and
a soft clock tick under everything — all painted on canvas and synthesised
with WebAudio at runtime. The game is static files with no network requests
and no image or sound assets.

## Play

Serve `game/` with any static HTTP server and open it in a desktop browser,
or run `node serve.ts` and open http://localhost:8080.

- Mouse — search the room, pick up and use items, lean into close-ups
- Keyboard — type the keypad code, turn dial wheels (1–3, Enter to try),
  `H` for a hint, `M` for sound, `Esc` to step back from a close-up
- Stuck? The Hint button points at the next link in the chain, and after a
  long stall the room itself glows softly where you should look

## Layout

- `game/index.html` — the page; loads the ES modules under `game/src/`
- `game/src/room.js` — the vault in one frame: clock, bookshelf, desk,
  painting, rug, and the door with its three locks
- `game/src/closeups.js` — keypad, dial wheels, book spines, clock face,
  painting and note, leaned into close
- `game/src/state.js` — the puzzle chain, inventory and hint ladder
- `game/src/hud.js` — header, lock tally, timer, inventory bar, title and
  escape screens
- `game/src/art.js` — wood, brass, lamplight and gear drawing primitives
- `game/src/audio.js` — synthesised clicks, clunks, beeps and clock tick
- `game/src/main.js` — boot, render loop, mouse and keyboard routing
- `game/src/shots.js` — deterministic screenshot states (`?shot=cover` etc.)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game; the first is the cover
