# Clouds vs Bugs

A lane defense mini game for event booths. One player, one gesture, about 100 seconds: place clouds on three lanes and keep the bugs away from the server.

**Play it now: <https://you-apps-code.github.io/clouds-vs-bugs/>** (nothing to install, no account)

**Watch the video: <https://www.youtube.com/watch?v=1o51nh3njSw>** (under two minutes)

![Title screen with the clouds on the left and the bugs on the right](docs/title.png)

You play for Cloud9 and defend the JetBrains server. Built for the [Cloud9 x JetBrains: Sky's The Limit Hackathon 2026](https://cloud9.devpost.com/), Category 3: Event Mini Game.

**Unofficial fan project, not endorsed by Cloud9 or JetBrains.**

## Why it works at a booth

- **No tutorial.** You tap a tile and the cloud in your hand lands there. That is the only control.
- **Short.** Most games end in under two minutes, so the line keeps moving.
- **The same course for everyone.** Scores are fair to compare, and a second try is a chance to do better at something you have already seen.
- **A second screen for the crowd.** The leaderboard runs on another monitor and updates as soon as a game ends.
- **Offline.** No server, account, installation or network.
- **Ready for the next player.** The results screen returns to the title after 20 seconds without activity.

## Play

Use the [online version](https://you-apps-code.github.io/clouds-vs-bugs/), or download this repository and open `src/index.html` in a browser to play offline. There is nothing to install or build.

![A game in the final wave, with clouds on the three lanes and bugs coming from the right](docs/play.png)

- Tap a tile to place the cloud in your hand. **Lightning** deals damage, **Snow** slows bugs and **Wind** pushes them back.
- Two equal clouds on the same tile merge into a stronger one.
- Bugs are worth more the farther from the server they fall.
- **TOP** sends few, tough bugs. **MID** sends fast ones. **BOT** sends pairs.

| Key | Action |
|---|---|
| `M` | Mute or unmute |
| `Esc` | Pause and ask before leaving the game |
| `L` | On the title screen, open the leaderboard for a second monitor |

On a phone, turn the screen sideways for a wider board. The game asks for fullscreen on the first tap if the browser allows it.

## Run a booth

![Second screen with the ten best scores and the last run](docs/leaderboard.png)

*Sample names and scores.*

1. Copy the entire `src/` folder to the booth PC and open `index.html`. Use an extended desktop for the two monitors.
2. Press `L` on the title screen. Allow the popup if prompted, move it to the second monitor, then return focus to the game.
3. Each finished game appears as **Guest**. To sign it, type one to three letters and press **Enter** or **Save**.

The board keeps the ten best scores of all time in that browser. Use a regular browser profile, not a private window, so they survive a restart. To start an event with an empty board, use a new browser profile.

## How the difficulty was set

The rules in `src/sim.js` are deterministic: the same course and the same moves always give the same game. That made it possible to test hundreds of courses with simulated players and choose one that you will probably lose the first time, have a real chance at on the second and usually win on the third.

| Simulated play | Wins | Typical length |
|---|---:|---:|
| First | 14% | 83 s |
| Second | 44% | 102 s |
| Third | 87% | 104 s |

400 games per row. The simulated players get faster and make fewer mistakes with each play. How much they improve is our assumption, not a measurement of real visitors.

## How it was built

One developer directed two AI agents and made the product decisions: the genre, the single player, the three lanes, the fixed course and the name.

| Tool | What it did |
|---|---|
| **WebStorm** | The project's IDE, where Codex worked. Its Chrome DevTools integration was used to test the two windows opened from disk |
| **Codex**, in JetBrains Air inside WebStorm | The original artwork, logo style and sound, the English interface, fullscreen on phones, the static background layer that reduces flicker, the leaderboard and the two-window booth mode. Air's built-in browser was used to check the screens |
| **Claude Code** | The first playable prototype, the rules, the simulated players and the course search, the final name and logo letters, reviews and this README |

Both agents follow the same rules in [AGENTS.md](AGENTS.md). The full story, with what went wrong, is in the [AI Showcase](AI_SHOWCASE.md).

## Develop

Requires Node.js for the tests and the simulations. There are no dependencies.

| Command | What it does |
|---|---|
| `npm test` | Checks the rules, the fixed course, the leaderboard and 100 consecutive booth games |
| `npm run balance` | Compares simulated strategies over many courses |
| `npm run course -- 1 100` | Searches for courses that meet the difficulty targets |

- `src/sim.js`: game rules, with no screen.
- `src/index.html`: screens, input and effects.
- `src/art.js` and `src/formation.js`: Canvas artwork and bug spacing.
- `src/sound.js`: Web Audio cues, generated locally.
- `src/booth.js` and `src/scores.js`: results, second window and score history.
- `.github/workflows/pages.yml`: runs the tests and publishes `src/` on every push to `main`.

Add `?seed=7` to the address to try another course, with its own leaderboard.

## License

[MIT](LICENSE). The artwork and sounds are original to this project.
