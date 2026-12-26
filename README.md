# Clouds vs Bugs

A lane defense mini game for event booths. One player, one gesture, about 100 seconds: place clouds on three lanes and keep the bugs away from the server.

You play for Cloud9 and defend the JetBrains server. Unofficial fan project, not endorsed by Cloud9 or JetBrains.

Status: playable prototype with original vector artwork and synthesized sound.

## Play

Open `src/index.html` in a browser. No install, build step or connection needed.

On a phone, turn the screen sideways for a wider board. The game requests fullscreen on the first tap if the browser allows it. Turn the phone upright to leave fullscreen.

- Tap a tile to place the cloud in your hand. Lightning deals damage, Snow slows bugs, and Wind pushes them back.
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
- `src/index.html`: screens, input, effects and local scores.
- `src/art.js` and `src/formation.js`: Canvas artwork and bug spacing.
- `src/sound.js`: original Web Audio cues, generated locally.
