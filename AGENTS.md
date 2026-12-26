# Agent Instructions

Instructions for AI coding agents (Claude, Junie, Codex or others, including through JetBrains Air) working on this game.

## Private local context

If `.workspace/AGENTS.local.md` exists, read it first. It holds the maintainer's private context and is not part of the public repository.

## Project

A single-player lane defense mini game for event booths. Read `README.md` for the scope.

## Hard rules

- Keep it simple: one player, one gesture, no tutorial. Do not add game rules without the maintainer's approval.
- Keep the rules in `src/sim.js` deterministic and free of any screen, time or `Math.random` dependency. Same course and same moves must give the same game.
- It must run offline, with no external requests.
- Any change to rules or numbers in `src/sim.js` changes the fixed course. Run `npm test`, check the difficulty targets again and bump the version in the score storage key in `src/index.html`.
- Original names, art and sound only. Do not copy Plants vs. Zombies or any Riot Games name, map, character or artwork. "Top", "mid" and "bot" are used only as generic genre terms.
- No real secrets in the repository.

## Working rules

- Keep changes small and focused, and verify them (tests and playing in a browser) before calling them done.
