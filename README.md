# The Clockmaker's Last Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/vickyair1/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/vickyair1/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Entry for the make.fun bounty [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

One moonlit room, shown whole in a single frame, and a door with **three
locks**: a keypad (Lock 1), three symbol dials (Lock 2), and a great iron
keyhole (Lock 3). Every clue is hidden in plain sight, and the clues chain
in an order you can work out:

- The **painting** — three birds, crimson, amber, teal — orders the books
  on the bookcase. Pull them right and a secret compartment opens: a brass
  **gear**.
- The **stopped clock** is missing that gear. Fit it, and the hands sweep
  round to **9:35** — the keypad code.
- The **stained-glass window** shows moon, star, key from top to bottom —
  the symbol-dial order, there all along.
- A brass key glints in the **plant pot**; it opens the desk drawer; the
  **torn note** inside sings the safe combination (20 · 45 · 10); the safe
  holds the **iron key** for Lock 3.

An inventory bar carries what you have found (click an item to use or read
it), the objective line always names the next thread, and the HINT button
pulses once the room has stalled — a hint only once you need one. All art
is drawn live on canvas (moonlight, dust, a flickering oil lamp, a ticking
clock) and every sound is synthesised with WebAudio: clicks with weight,
book sighs, a clock chime, bolt-thunks, and a dawn chorus of one door
creaking open. Escape is scored on time, hints, and clicks.

## Play

Serve the folder statically and open `game/index.html` in a desktop
browser — no network, no build step:

```sh
python3 -m http.server 8080
# then open http://localhost:8080/game/
```

Mouse to look and use; `H` for a hint, `Esc` closes a close-up, digits and
Enter work on the keypad. Screenshot presets: `?shot=room`, `?shot=keypad`,
`?shot=dials`, `?shot=escape`.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/main.js` — state, the clue chain, hotspots, HUD, inventory
- `game/src/room.js` — paints the whole room in one frame, every frame
- `game/src/panels.js` — close-ups: keypad, symbol dials, bookcase, safe, note
- `game/src/audio.js` — WebAudio synthesis, no audio files
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program
- `screenshots/` — four real renders of the game (`shots.json` lists them)

MIT licensed; see `LICENSE`.
