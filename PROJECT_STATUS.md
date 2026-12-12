# Pirate Treasure project status

**Current milestone — Phase 5 complete.** The game engine is tested in TypeScript.
The mobile app still displays only the Pirate Treasure title. Gameplay is not
yet connected to the UI. No subsequent implementation phase is underway.

Implementation baseline reviewed on 2026-12-12 at Git revision `b524db4`.
See [README.md](README.md) for setup and [AGENTS.md](AGENTS.md) for project rules.

## Completed phases

| Phase | Delivered | Git evidence |
| --- | --- | --- |
| 1. Project setup | Expo SDK 58, React Native, strict TypeScript, npm, ESLint, Jest and title screen | `eb34b2c` |
| 2. Level generation | 200 deterministic, immutable levels and shared types | `c6d5dc1` |
| 3. Opponent algorithms | Random, Greedy and bottom-up interval DP with decision details | `df90090` |
| 4. Independent verification | Test-only minimax oracle, guaranteed-gold reference and fingerprint checks | `672aba9` |
| 5. Game engine and state management | Isolated sessions, turns, scores, results, history, explanations and resets | `b524db4` |

## Latest automated validation

| Command | Result |
| --- | --- |
| `npm.cmd run typecheck` | Passed, zero TypeScript errors |
| `npm.cmd run lint` | Passed, zero ESLint errors or warnings |
| `npm.cmd test` | 8 suites passed. 261 tests passed, 0 failed, 0 skipped |

The following counts describe cases inside the Jest tests.

- `tests/exhaustive.test.ts` compares 1,956 distinct ordered arrays and 30,336
  intervals with exhaustive minimax. Additional fixtures reach 10 chests.
- `tests/level-verification.test.ts` checks 689,344 intervals across all levels
  using a polynomial-time guaranteed-gold calculation. The SHA-256 fingerprint
  of the serialized level collection matched
  `091fc671b509d0198a9358090e85e1609073dce625c66c363e59287b10a8f096`.
- `tests/game-simulation.test.ts` completes 600 games and 45,888 moves across
  all three difficulties, including 312 games with 100 chests. It checks
  endpoint legality, turn order, gold conservation and final outcomes.
- `tests/game.test.ts` confirms both Player responses to the professor's example.
  Hard opens with 3, then takes 8 and wins 11-5 in both branches.

## Architecture and public APIs

The domain modules are independent of React Native. Shared types live in
`src/types/`. The app entry point is `index.ts`. `App.tsx` renders
`src/screens/TitleScreen.tsx`.

| Module | Public entry points |
| --- | --- |
| `src/level-generation` | `getLevel(levelNumber): Level`, `getAllLevels(): readonly Level[]` |
| `src/algorithms` | `createOpponent(difficulty, chests, random?): Opponent`. The Hard overload returns `HardOpponent`. |
| `src/game` | `createGame(levelNumber, difficulty, random?): GameSession`, `createCustomGame(level, difficulty, random?): GameSession` |

- Levels use the level number as the seed. Opponent difficulty never changes
  the chest sequence or starting participant.
- Opponents expose `decide(left, right)` on inclusive original indices. Hard
  also exposes `difference(left, right)`. Easy accepts an injected random source.
- Each session keeps the opponent private. `getState()`, `playerMove(side)`,
  `computerMove()`, `restart()`, `changeDifficulty(mode)` and `changeLevel(number)`
  return frozen `GameState` snapshots. One accepted move takes one chest.
  The caller schedules computer moves. Rejected actions throw and preserve state.
- Completed games have a null turn and a Player, Computer or Draw result.
  History stores original indices and post-move scores. Hard explanations retain
  the latest pre-move sequence and interval differences through completion.
  Restart and configuration changes clear scores, history and explanations.
- Easy and Medium opponents use O(1) setup. Hard builds one O(n²) table in
  O(n²) time. All opponent decisions take O(1). A session move copies history
  and remaining chests in O(n) time and space. Full games take O(n²) time.
  Retaining every snapshot can use O(n²) space.

## Device testing and limitations

- Android and iOS are configured in `app.json`. The user reported a successful
  physical iOS test of the Phase 1 title screen. No physical Android test is
  recorded. The current engine has no on-device gameplay verification.
- The title smoke test and game simulations run in Jest. No device test was
  performed during this documentation update.
- There is no gameplay screen, navigation, level or difficulty picker, computer
  turn scheduling, explanation screen or persistent progress. Sessions are in memory.

## Upcoming work and remaining roadmap

The next phase has no confirmed scope in the repository. The following is a
proposed sequence, subject to the user's next request.

1. Connect level and difficulty selection to session creation.
2. Build a playable view with endpoint controls, scores, turn feedback,
   computer move scheduling, results and restart controls.
3. Display the saved Hard explanation in a “Why This Chest?” view.
4. Verify the integrated flows on physical Android and iOS devices, rerun
   regression checks and update usage and assignment documentation.
