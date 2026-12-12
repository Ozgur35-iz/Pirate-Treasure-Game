# Pirate Treasure project status

**Current milestone — Phase 8 complete.** Home, gameplay, results and Hard
explanations share the maritime theme. Phase 9 integration testing is next.

Phase 8 was validated on 2026-12-12 in the working tree based on `39a164f`.
See [README.md](README.md) for setup and [AGENTS.md](AGENTS.md) for project rules.

## Completed phases

| Phase | Delivered | Git evidence |
| --- | --- | --- |
| 1. Project setup | Expo SDK 58, React Native, strict TypeScript, npm, ESLint, Jest and title screen | `eb34b2c` |
| 2. Level generation | 200 deterministic, immutable levels and shared types | `c6d5dc1` |
| 3. Opponent algorithms | Random, Greedy and bottom-up interval DP with decision details | `df90090` |
| 4. Independent verification | Test-only minimax oracle, guaranteed-gold reference and fingerprint checks | `672aba9` |
| 5. Game engine and state management | Isolated sessions, turns, scores, results, history, explanations and resets | `b524db4` |
| 6. Core Mobile UI | Home, all levels and modes, scrolling chests, fixed actions, automatic Computer moves and results | `a000fbc` |
| 7. DP Decision Explanation UI | Hard-only saved decision screen with pause and resume | `39a164f` |
| 8. Pirate Theme and Visual Design | Storm backdrop, original crest, plunder chests and themed screens | `src/components/Maritime.tsx`, `src/components/styles.ts` |

## Latest automated validation

| Command | Result |
| --- | --- |
| `npm.cmd run typecheck` | Passed, zero TypeScript errors |
| `npm.cmd run lint` | Passed, zero ESLint errors or warnings |
| `npm.cmd test` | 11 suites passed. 289 tests passed, 0 failed, 0 skipped |
| Metro development bundles | Android and iOS returned HTTP 200 and included the themed components |

The following counts describe cases inside the Jest tests.

- `tests/theme.test.ts` checks seven opaque text and background pairs for at
  least 4.5:1 contrast and minimum button and chest dimensions of 48 by 48.
- `tests/explanation-ui.test.tsx` checks the professor's opening, signed
  differences, ties, a singleton, 100 saved chests, navigation, reset and timers.
- `tests/App.test.tsx` and `tests/game-ui.test.tsx` cover selection, level 200,
  turn controls, timer cleanup, rapid taps, Strict Mode, results and replay.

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
`src/types/`. The app entry point is `index.ts`. `App.tsx` retains menu choices
and creates a session on Start. HomeScreen and GameScreen share controls in
`src/components/`. GameScreen also renders results. The UI hook `useGameSession`
guards moves by snapshot identity and clears its 500 ms timer when the snapshot
or session changes or the screen unmounts. Opening ExplanationScreen cancels
the pending timer. Close or Android Back resumes a pending Computer turn with
a fresh 500 ms delay. The screen reads the immutable pre-move explanation
without recomputing DP. Rendering r saved chests takes O(r) time and UI space.
Domain APIs are unchanged.

The presentation layer uses `react-native-svg` 15.16.0 for original local
vector drawings and system fonts for text. Gameplay and explanations share
the memoized chest drawing. Rendering a row of r chests remains O(r).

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

- The user reported the Phase 1 iOS title check and all five Phase 6 manual
  test groups on a physical iPhone, including the home screen, Level 1 Medium
  gameplay, Level 200 Medium rendering with 100 chests, fixed endpoint controls
  and the game result screen.
- Physical Android testing remains pending. Phase 7 has automated coverage only.
  The Android Back listener was tested with a mock. Verify actual scrolling,
  candidate layout and back behavior on devices.
- Sessions are in memory. Phase 8 styling has automated checks only. Verify the
  crest, gradient, system fonts, safe areas, disabled states and 100-chest
  scrolling performance on physical devices.

## Upcoming work and remaining roadmap

| Phase | Status |
| --- | --- |
| 6. Core Mobile UI | Complete, automated checks passed |
| 7. DP Decision Explanation UI | Complete, automated checks passed |
| 8. Pirate Theme and Visual Design | Complete, automated checks and both Metro bundles passed |
| 9. Integration and Edge Case Testing | Next |
| 10. Physical Mobile Device Testing | Pending on Android and iOS |
| 11. Final Source Code Review and Bug Fixes | Pending |
| 12. README and ZIP Submission Package | Pending |
| 13. Oral Assessment Preparation | Pending |
