# Pirate Treasure

A mobile game project for the Algorithm Analysis and Design course.
Phase 1 includes a title screen and development tools. Gameplay is outside this phase.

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
- `npm test` renders the app in Jest and checks the title.
- `npx expo install --check` checks package versions against Expo SDK 58.

## Layout

- `index.ts` registers the root component in `App.tsx`.
- `src/screens/` contains screens.
- `src/components/` is reserved for reusable UI.
- `src/game/` is reserved for game rules and state.
- `src/algorithms/` is reserved for algorithms.
- `src/level-generation/` is reserved for level generation.
- `src/types/` is reserved for shared TypeScript types.
- `tests/` contains automated tests.
