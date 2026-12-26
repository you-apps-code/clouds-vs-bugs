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
- `M` mutes the sound. **Exit** or `Esc` pauses play. Choose **Resume** to continue or **Leave game** to return to the title without saving a score.
- Choose **Leaderboard** on the title screen to see the all-time top 10. **Back** or `Esc` returns to the title.

Everyone plays the same fixed course. Scores stay in the browser across days, including scores from earlier daily boards. `src/index.html?seed=7` loads another course for testing with its own leaderboard.

## Run a booth

1. Copy the entire `src/` folder to the booth PC and open `index.html`. Use an extended desktop for the two monitors.
2. Press `L` on the title screen. Allow the popup if prompted, move it to the second monitor, then return focus to the game. Both windows run offline.
3. Each finished round appears as **Guest**. To add initials, type one to three letters and press **Enter** or **Save**. Choose **Play Again** to retry. After 20 seconds of inactivity the results close and the initials field clears. `Esc` returns to the title immediately.

The second window shows the latest run and the ten highest scores of all time. Ties stay in play order. Use a regular browser profile with local storage enabled to keep scores across reloads.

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
- `src/booth.js` and `src/scores.js`: results, spectator window and local score history.
