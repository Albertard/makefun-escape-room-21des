[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Albertard/makefun-escape-room-21des/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Albertard/makefun-escape-room-21des/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# Meridian Lock — the clockmaker's last room

An original escape room game built for the make.fun "best escape room game"
bounty (best-escape-room-game-20261221-1600). You wake in Master Meridian's
workshop on a rainy night. The door is held by **three locks** — an electronic
keypad bolt, a chain padlock, and a crank deadbolt — and everything you need
is in this one room, some of it hidden in plain sight. You have ten minutes
before the night watch arrives.

## Play

Serve the folder statically and open `game/index.html`, or from the repo root:

```
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No network requests, no
build step, no libraries — plain canvas and WebAudio synthesis.

## How it plays

- **Mouse** — hover to see what can be searched, click to examine, take and
  use. Click an inventory item to select it and read its description.
- **Keyboard** — type the keypad code, turn the safe dial with arrow keys,
  `Enter` sets a dial number, `Esc` steps back, `H` hint, `M` sound,
  `R` restart.

The chain of the room: a brass key under the rug opens the desk drawer; the
drawer holds a crank, a screwdriver and the clockmaker's note; the
screwdriver opens the wall vent; the fuse inside wakes the keypad. The
painting says *the moon keeps the hour* — and the great clock stopped at a
very particular time. The safe listens to the three red books on the shelf,
left to right, and keeps the silver key for the chain. A square shaft beside
the door knob wants the crank.

## What's in the room

- One moonlit workshop in a single frame: rain on the window, a pendulum
  clock whose hands stopped long ago, eight moon phases in a gilt frame, a
  bookshelf with three red books, a lamp-lit desk with gears and a cooling
  teacup, an iron safe with a numbered dial, a fuse box, a patterned rug,
  a fern, and Miso the cat asleep on a cushion.
- A three-lock status board over the door, an inventory bar with item
  descriptions, an objective line, a ten-minute countdown, a hint system
  that always points at the next unsolved step, and click/hint counters.
- Modal close-ups for the keypad, the safe dial and the clockmaker's note,
  each fully usable by mouse or keyboard.
- Procedural sound: key turns, drawer slides, screwdriver ratchets, keypad
  beeps, dial ticks, a falling chain, the crank's clunk, and a dawn chime.
  No audio files.
- Win screen with stars, time to spare and score; lose screen when the
  night watch arrives.

## Layout

- `game/index.html` — page shell
- `game/src/room.js` — the room's art, HUD, title/end screens, modal close-ups
- `game/src/main.js` — puzzle logic, inventory, input, timer, screenshot poses
- `game/src/sound.js` — synthesised clicks, locks and chimes
- `main.ts` — hands `game/` and `screenshots/` to `/output` with the dossier
- `screenshots/` — the room mid-escape, title, keypad close-up, and the dawn

Screenshot poses are built in: `game/index.html?shot=room|title|keypad|win`
freezes a composed scene rendered by the game's own code.

## License

MIT — see `LICENSE`.
