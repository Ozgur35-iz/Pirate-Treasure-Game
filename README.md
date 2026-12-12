# Pirate Treasure

A mobile game project for the Algorithm Analysis and Design course.
The project includes deterministic levels, three opponent algorithms and a game engine.

## Playing on mobile

Scroll the level numbers or jump to a milestone, then select Easy, Medium or
Hard and tap **Start Game**. All 200 levels are unlocked. The starter depends
on the level. On your turn, tap a highlighted end chest or use **Take Left**
or **Take Right**. The buttons show the gold values and stay below the scrolling
board. Swipe horizontally to inspect the full sequence. The computer moves
automatically after about half a second.

The higher final score wins. **Restart** and **Play Again** reset the same
configuration. **Main Menu** discards the session and keeps your level and
difficulty selections until you close the app.

`App.tsx` creates the session on Start and switches between home and game.
`GameScreen` renders the final result when the session completes. The UI hook
`useGameSession` schedules one response per Computer snapshot, checks snapshot
identity before acting and cancels timers on replacement or unmount. The engine
owns the rules. Safe-area handling uses `react-native-safe-area-context`.

## Visual design

The midnight-blue sea, ship silhouette, kraken crest, planked deck and iron-bound
chests are original inline vectors in `src/components/Maritime.tsx`, drawn with
Expo-compatible `react-native-svg`. No network images or custom fonts are needed.
Shared colors and system typography live in `src/components/styles.ts`.

Gold marks primary actions. Seafoam outlines and text labels identify available
ends and the saved choice in Hard mode. During the computer turn, the fixed
buttons stay visible but dim. The results screen repeats the crest with gold
for a win, copper for a loss and seafoam for a draw.

## Why This Chest?

In Hard mode, **Why This Chest?** becomes available after the first computer
move and stays available on the results screen. The highlighted chest and
candidate show the computer's choice. Swipe the chest row to inspect the full
sequence as it was before that move. Both estimates use the saved decision
and assume optimal play from then on. Positive numbers favor the computer,
negative numbers favor you and zero means equal gold on those chests alone.
Earlier scores are excluded. Equal estimates favor Left.

Opening this screen pauses a pending Computer turn. **Close** or Android Back
returns to the same game and gives a pending response a fresh 500 ms delay.
The next computer move replaces the explanation. Restart and Play Again clear it.

## Device testing record

The user reported completing all five Phase 6 manual test groups on iPhone,
including the home screen, Level 1 Medium gameplay, Level 200 Medium with
100 chests, fixed endpoint controls and the result screen. The user also
reported completing the Phase 7 and 8 iPhone checks and all eight Phase 10
manual groups on iPhone. Physical Android testing remains pending.
See [PROJECT_STATUS.md](PROJECT_STATUS.md) for coverage and limits.

## Level generation

Import `getLevel(number)` or `getAllLevels()` from `src/level-generation`.
Levels run from 1 through 200. Invalid numbers throw a `RangeError`.
Each level has `n = min(100, 4 + 2 * floor((level - 1) / 2))` chests.
The level number seeds a fresh SplitMix32 generator. Its first draw selects
Player or Computer. A partial Fisher-Yates shuffle then selects and orders
`n` distinct integers from 1 through `2n`, using rejection sampling to avoid
modulo bias. The same level always starts identically across opponent modes
and app restarts without storage. Level objects and arrays are frozen.

## Opponent algorithms

Create one opponent per chest sequence. Pass inclusive, zero-based indices into
the original sequence for each decision. Empty sequences, invalid intervals and
unsupported difficulties throw a `RangeError`.

```ts
import { createOpponent } from './src/algorithms';

const hard = createOpponent('Hard', [4, 8, 1, 3]);
const move = hard.decide(0, 3);
const advantage = hard.difference(0, 3);
```

| Difficulty | Rule | Setup time | Extra space | Time per decision |
| --- | --- | --- | --- | --- |
| Easy | Randomly choose either end with equal probability | O(1) | O(1) | O(1) |
| Medium | Take the larger endpoint | O(1) | O(1) | O(1) |
| Hard | Maximize the final score difference | O(n²) | O(n²) | O(1) |

Easy uses `Math.random` by default. An optional third argument supplies a draw
in [0, 1) for tests. Draws below 0.5 choose Left. Medium and Hard break ties
to the left. All three return Left for a single chest.

Hard stores a private copy of the chest values A and builds a table in order
of increasing interval length. DP[i][j] is the current participant's gold minus
the other participant's gold from that remaining interval alone, assuming
optimal play by both. The participant changes after each choice, so subtract
the next participant's advantage.

```text
DP[i][i] = A[i]
DP[i][j] = max(A[i] - DP[i+1][j], A[j] - DP[i][j-1])
```

Preprocessing fills n(n+1)/2 valid entries once. Each later decision uses
at most two table reads and constant extra space. Hard returns the original
bounds, both endpoint values and both candidate differences with the move.

In the professor's example above, the computer starts. Medium takes 4 on the
left. Hard compares 4 - 6 = -2 with 3 - (-3) = +6 and takes 3 on the right,
giving the computer an optimal final lead of 6.

## Game sessions

```ts
import { createGame } from './src/game';

const game = createGame(1, 'Hard');
const initial = game.getState();
const next = initial.turn === 'Player' ? game.playerMove('Left') : game.computerMove();
```

Each call to a move method takes one endpoint and returns a frozen snapshot.
The caller schedules each turn. Wrong turns and moves after completion throw
an Error. Invalid sides on a Player turn and invalid configurations throw a
RangeError. Rejections preserve the current snapshot and consume no random draw.

Snapshots expose the original `chests`, inclusive `left` and `right` indices,
`remaining` (use its length for the count), `leftValue`, `rightValue`, both
scores, `turn`, `status`, `result`, `history` and `explanation`. Each move credits
the acting participant and records the original index and both updated scores.
Turns alternate until the last chest. Then status becomes Completed, turn and
endpoint values become null, and the higher score wins (Player, Computer or Draw).

The session privately reuses one opponent. Each Hard computer move saves its
move number, frozen pre-move sequence and decision. Candidate differences cover
only that remaining interval and exclude earlier scores. Player moves and
completion preserve the latest explanation. Other modes always expose null.

`restart()` resets play on the original configuration. `changeDifficulty(mode)`
keeps the level and starter. `changeLevel(number)` loads a generated level at the
current difficulty. All three clear history, scores and explanations. For tests,
`createCustomGame(level, mode)` copies a Level with 1–100 positive integer chests
and a safe integer total. Both factories accept an optional third argument for
Easy's random source.

Preparing a new sequence takes expected O(n) time and O(n) space for Easy and
Medium, or O(n²) time and space for Hard. Decisions take O(1). Each move copies
h history entries and r remaining values, costing O(h + r + 1) time and space.
Reading the current snapshot and restarting are O(1). A full game costs O(n²)
time. Retaining all snapshots can consume O(n²) space.

## Setup

Install Node.js LTS with npm and an Expo Go release supporting Expo SDK 58.
From the repository root, install the locked dependencies and start Metro.

```sh
npm ci
npm start
```

Connect your phone and computer to the same Wi-Fi network. Scan the QR code
with Expo Go on Android or Camera on iOS. The home screen should show **Pirate Treasure**.
Press Ctrl+C in the terminal to stop Metro.

For a configured Android emulator, use `npm run android`. The iOS simulator
requires macOS and Xcode. Use `npm run ios` there.

## Checks

- `npm run typecheck` checks TypeScript in strict mode.
- `npm run lint` runs ESLint.
- `npm test` checks mobile interactions, turn timers, levels, opponents and full games.
- `npx expo install --check` checks package versions against Expo SDK 58.

## Layout

- `index.ts` registers the root component in `App.tsx`.
- `src/screens/` contains the home and game screens and session hook.
- `src/components/` contains reusable controls, the chest row and shared styles.
- `src/game/` manages sessions and immutable state transitions.
- `src/algorithms/` contains the opponent factory and three strategies.
- `src/level-generation/` generates individual levels and the full set.
- `src/types/` contains shared TypeScript types.
- `tests/` contains automated tests.
