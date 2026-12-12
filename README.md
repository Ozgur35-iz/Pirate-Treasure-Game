# Pirate Treasure

A mobile game project for the Algorithm Analysis and Design course.
The project includes deterministic levels and three opponent algorithms.
The app still displays the title screen.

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

## Setup

Install Node.js LTS with npm and an Expo Go release supporting Expo SDK 58.
From the repository root, install the locked dependencies and start Metro.

```sh
npm ci
npm start
```

Connect your phone and computer to the same Wi-Fi network. Scan the QR code
with Expo Go on Android or Camera on iOS. The screen should show **Pirate Treasure**.
Press Ctrl+C in the terminal to stop Metro.

For a configured Android emulator, use `npm run android`. The iOS simulator
requires macOS and Xcode. Use `npm run ios` there.

## Checks

- `npm run typecheck` checks TypeScript in strict mode.
- `npm run lint` runs ESLint.
- `npm test` checks the opponents, all 200 levels and the title screen in Jest.
- `npx expo install --check` checks package versions against Expo SDK 58.

## Layout

- `index.ts` registers the root component in `App.tsx`.
- `src/screens/` contains screens.
- `src/components/` is reserved for reusable UI.
- `src/game/` is reserved for game rules and state.
- `src/algorithms/` contains the opponent factory and three strategies.
- `src/level-generation/` generates individual levels and the full set.
- `src/types/` contains shared TypeScript types.
- `tests/` contains automated tests.
