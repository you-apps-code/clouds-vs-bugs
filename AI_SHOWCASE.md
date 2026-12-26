# AI Showcase

How Clouds vs Bugs was built with AI in WebStorm and JetBrains Air, for the "Best AI-Powered Workflow Story" prize of the Cloud9 x JetBrains: Sky's The Limit Hackathon 2026.

**In short:** the game started as a plain prototype with working rules and no art. In WebStorm, with Codex running in JetBrains Air, it became something you would stop to play at a booth: original art and sound, fullscreen on phones, and a live leaderboard that works without wifi. The rules stayed the same, so both versions can play the same game move by move.

![The same game in both versions: the first prototype on the left and the final game on the right](docs/prototype-to-final.png)

*The same course and the same moves at the same second, in the first version and in the final one.*

## Who did what

| Tool | Role |
|---|---|
| **WebStorm** | The project's IDE. Its Chrome DevTools integration was used to test the game and the leaderboard in two windows, opened from disk and offline |
| **JetBrains Air** | Where Codex's tasks ran, inside WebStorm. Its built-in browser was used to play and check the screens at desktop and phone sizes |
| Codex, in Air | Original art and sound, English interface, fullscreen on phones, two-layer drawing, leaderboard, score screen and booth mode |
| Claude Code | First prototype, game rules, simulated players and course search, final name and lettering, reviews, publication and the demo video |
| The developer | The idea, every decision about the game, and the first games played by a person |

Both agents read the same [AGENTS.md](AGENTS.md). It is short on purpose: keep it simple, add no rules without approval, original art only, and it must run offline.

## What WebStorm and Air added, task by task

| Task in Air | What came out | How it was checked |
|---|---|---|
| Identity | Clouds, three kinds of bug, scenery and logo style drawn in code, and synthesized sound | Played in Air's browser, from the title to a loss and a new game. At 390 × 844 the score display was cut off, and it was fixed |
| English interface | Every message, action and result | Title checked in Air's browser, the other texts with a simulated canvas |
| Fullscreen on phones | Fullscreen in landscape, respecting the safe areas | Touch emulation in Air's browser at 844 × 390, plus 324 simulated coordinate checks |
| Flicker | A background painted only when the layout changes | Touch test in Air's browser at 740 × 340, then a real Android phone |
| Leaderboard and booth mode | Top 10, initials, automatic return to the title and a second window for another monitor | Two windows opened from disk and offline, with WebStorm's Chrome DevTools integration |
| Review after the developer played | A separate Save button, the leaderboard inside the game, and a question before leaving a game | Pause, resume and exit in Air's browser |

Each task had a clear limit, a check in a browser and the automated tests. The developer played the game between tasks, and that led to more changes. The rules are in one file with no screen, clock or random numbers, so Codex could redo everything around it and the tests would notice if a game changed.

## Four problems, and how they were solved

### 1. Two screens with no server

The leaderboard has to work on a second monitor without wifi, from a folder on disk. Pages opened that way may not share storage, so Codex added a direct message channel between the two windows.

Then it tried to break it: 100 accelerated games in a row in Chrome, offline, with both windows open. Half of them ended with "Play again" and half with the automatic return to the title. It repeated the run with storage blocked. All the scores were right, and the next game started normally.

The first attempt at that test was wrong: it queued so many frames that it overloaded the tab. Codex fixed the test and ran it again before trusting any number.

### 2. Flashes on a phone

On a real Android phone, the background flashed. Claude Code blamed the twinkling stars. That was wrong. Codex, in Air, looked again and saw that the game was repainting the whole background in every frame. It split the drawing into two layers, so the background is painted only when the layout changes.

The flashes are gone in Chrome. An occasional one remains in Firefox on Android, and we decided to stop there because the game is meant for a booth PC.

### 3. Making people want a second try

A booth visitor plays one, two or three games. We wanted them to lose the first, have a real chance in the second and win the third.

Claude Code wrote simulated players that react slowly and make mistakes, and a script that searches for a course with that curve. **At first none of 1,000 courses passed.** The answer was not to relax the target. The start became gentler, the end harder, and stopping bugs far away worth more. Then course 320 passed.

| Simulated play | Wins | Typical length |
|---|---:|---:|
| First | 14% | 83 s |
| Second | 44% | 102 s |
| Third | 87% | 104 s |

400 games per row. How fast people improve is our assumption, not a measurement.

### 4. The bug that only a person could find

The simulated players never complained. The developer's first game showed the problem: it was lost with one bug left, after Snow and Wind had stopped working near the end and nothing on the screen had said so. The agent had added that rule to stop games from going on forever.

It is now a tiebreak that comes much later, with a countdown on the screen. **Simulations can tell you if a game is balanced. They cannot tell you if it feels fair.**

## Where the developer changed the course

- **No to clever ideas.** One proposal had you team up with recordings of yourself. It was dropped because it had to be explained.
- **TOP, MID and BOT.** Naming the lanes after esports was the developer's idea. After that, each lane got its own kind of bug.
- **One course for everyone.** An agent had proposed a new course each day. The developer pointed out that nobody comes back to a booth the next day.
- **No extra time.** An agent proposed an endless mode for good players. The answer was to leave the game as it was.
- **The name.** The game was called Nimbus Patrol for a while. The developer went back to Clouds vs Bugs, which explains it in three words.

## What we would tell another team

- **Check where you build.** With the browser inside the IDE, looking at the real page was part of the task and not a step for later.
- **Separate the rules from the screen.** It let two agents work on the same game without breaking each other's work.
- **Give both agents the same short rules, and a log.** At one point Claude Code offered to build the second screen when Codex had already finished it. The answer was in the Git history. Now it looks there first.
- **Let one agent question the other.** The flashes were fixed because the second one did not accept the first explanation.
- **Play it yourself, early.**

## Limits

- Only the developer has played it so far. The percentages come from simulated players.
- It has not been tested with two physical monitors or at a real event.
- The commits do not separate the work of each agent. The tables above come from the development log kept during the project.
