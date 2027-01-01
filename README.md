# button-and-broom

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/writing11/button-and-broom/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/writing11/button-and-broom/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

Button & Broom is a complete, original curling game in the browser: three ends against a house AI, with aiming prediction, curl, sweeping and full scoring. No build step, no dependencies, no network access.

## Run it

```sh
open game/index.html
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=dab5ag1h&utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>

A complete, original curling game that runs in a desktop browser with no
build step, no dependencies and no network access. Play three ends against
a house AI that draws, guards and attempts takeouts.

## Play

Open `game/index.html` in any modern desktop browser — that's it.

Or serve the folder:

```sh
npx serve game
# then open the printed URL
```

## How to play

- **Aim & deliver:** drag on the sheet and release (slingshot style), or
  use ←/→ to aim and hold/release Space to charge and throw.
- **Curl:** choose a handle rotation (left / straight / right) before the
  delivery; the stone bends sideways as it slows.
- **Sweep:** hold the Sweep button or the `S` key while your stone slides
  to carry it farther and keep it straighter.
- **Score:** 4 stones each per end. Only the team closest to the button
  scores, one point for each stone beating the opponent's best. Stones
  leaving the sheet are removed, and a delivery that fails to cross the
  hog line (without touching another stone) is hogged off.

The aiming guide simulates the real physics, curl included, so the dotted
path and resting-spot marker show where the stone will finish if it hits
nothing.

## Project layout

- `game/index.html` — the game: rendering, input, AI opponent, scoreboard.
- `game/src/physics.js` — dependency-free stone physics (friction, sweeping,
  curl, elastic collisions) and end scoring. Shared by the game and tests.
- `tests/physics.test.js` — Node test suite for the physics and scoring.
- `main.ts` — make.fun entry point: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `screenshots/` — screenshots of the game for the make.fun dossier.
- `vendor/makefun-game.ts` — vendored make.fun dossier library.

## Tests

Requires Node.js 18+ (developed on Node 22+):

```sh
node --test
```

## License

MIT — see `LICENSE`.
