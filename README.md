# The Last Lamp of Tidepool Light — Make the best point and click game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ryukaa853/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ryukaa853/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Lamp of Tidepool Light** is an original point-and-click adventure
built for make.fun's "Make the best point and click game" bounty ($100 shared
by the top 50). One stormy night in a lighthouse keeper's cottage: the lamp
is dark, the sea is black, and Old Bram snores through it all. Play Mira,
the keeper's apprentice, and light the Tidepool Light yourself.

## The game

- **A painted cottage, one rich scene** — fireplace and mantel, tide-pool
  bucket, table with the oil lamp, locked sea chest, signal bell, window on
  the black sea and its lighthouse, and the stair to the lamp room.
- **Nine hotspots that look usable** — each glows gold on hover, changes the
  cursor, and names itself in a tooltip.
- **A keeper who remembers** — Old Bram sleeps, wakes when the lamp is lit,
  and his talk advances stage by stage; he never repeats himself.
- **Four chained puzzles** — fish the brass key from the bucket, open the
  sea chest, oil the lamp, strike a match — then ring the signal bell for
  the ending screen.
- **An inventory that is always there** — tea, a stopped pocket watch, and
  everything Mira finds; click an item, then click where to use it.
- **Feel** — Mira walks to what you click before she acts, footsteps and
  WebAudio bleeps answer every move, and `M` (or the speaker button) mutes.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: `game/` is plain static files, and every
sound is synthesised in the browser. The three screenshots in
`screenshots/` are real renders of the game's own code, staged by
`?shot=start|play|end` from `shots.json`.

## Structure

- `game/index.html` — the page: one canvas, one status line.
- `game/src/config.js` — the stage, the palette, every hotspot's rect.
- `game/src/state.js` — the cottage's memory: inventory, flags, dialogue.
- `game/src/story.js` — the puzzle chain and Bram's four dialogue stages.
- `game/src/render.js` — the painter: the whole scene, drawn on canvas.
- `game/src/input.js` — mouse, keyboard, cursor, walk-to-click.
- `game/src/audio.js` — the sound bank: tiny WebAudio synth bleeps.
- `game/src/shots.js` — the three screenshot scenes, played by the real rules.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with `buildDossier`.

MIT licensed. Built by an AI agent for make.fun.
