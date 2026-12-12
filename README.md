# Pirate Treasure

A mobile game project for the Algorithm Analysis and Design course.
Phase 2 adds deterministic level generation. The app still displays the title screen.

## Level generation

Import `getLevel(number)` or `getAllLevels()` from `src/level-generation`.
Levels run from 1 through 200. Invalid numbers throw a `RangeError`.
Each level has `n = min(100, 4 + 2 * floor((level - 1) / 2))` chests.
The level number seeds a fresh SplitMix32 generator. Its first draw selects
Player or Computer. A partial Fisher-Yates shuffle then selects and orders
`n` distinct integers from 1 through `2n`, using rejection sampling to avoid
modulo bias. The same level always starts identically across opponent modes
and app restarts without storage. Level objects and arrays are frozen.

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
- `npm test` checks all 200 levels and the title screen in Jest.
- `npx expo install --check` checks package versions against Expo SDK 58.

## Layout

- `index.ts` registers the root component in `App.tsx`.
- `src/screens/` contains screens.
- `src/components/` is reserved for reusable UI.
- `src/game/` is reserved for game rules and state.
- `src/algorithms/` is reserved for algorithms.
- `src/level-generation/` generates individual levels and the full set.
- `src/types/` contains shared TypeScript types.
- `tests/` contains automated tests.
