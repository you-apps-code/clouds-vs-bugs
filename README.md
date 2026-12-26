# Clouds vs Bugs (working title)

A lane defense mini game for event booths. One player, one gesture, about 100 seconds: place clouds on three lanes and keep the bugs away from the server.

Status: playable prototype with basic shapes. In-game text is still in Spanish.

## Play

Open `src/index.html` in a browser. No install, build step or connection needed.

- Tap a tile to place the cloud in your hand. Lightning damages, snow slows, wind pushes back.
- Two equal clouds on the same tile merge into a stronger one.
- Bugs are worth more the farther from the server they fall.
- **TOP** sends few, tough bugs. **MID** sends fast ones. **BOT** sends pairs.
- `M` mutes the sound and `Esc` goes back to the start screen.

Everyone plays the same fixed course. Scores stay in the browser and the board starts empty each day. `src/index.html?seed=7` loads another course for testing.

## Develop

Requires Node.js for the tests and the simulations. There are no dependencies.

| Command | What it does |
|---|---|
| `npm test` | Checks the rules and the fixed course |
| `npm run balance` | Compares simulated strategies over many courses |
| `npm run course -- 1 100` | Searches for courses that meet the difficulty targets |

- `src/sim.js`: game rules, deterministic, no screen.
- `src/index.html`: drawing, input, sound and scores.
