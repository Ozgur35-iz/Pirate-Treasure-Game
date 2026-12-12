# Pirate Treasure

Algorithm Analysis and Design · Assignment 3 · 2026

Pirate Treasure is a two-player mobile game against a computer opponent.
Each turn offers just two choices. A large reward now can expose an even
larger one on the next turn. Play the same level against Random, Greedy
and Dynamic Programming to compare their decisions.

## Install and launch

Use Node.js LTS with npm, an internet connection for installation and
Expo Go compatible with **Expo SDK 58**. The project uses React Native
0.88.2, React 19.3.0 and strict TypeScript. No backend, database, private
keys or project-specific environment variables are required.

1. Extract the ZIP. Open PowerShell in the extracted `Pirate-Treasure`
   folder containing `package.json`. Install the exact locked dependencies.

   ```powershell
   npm.cmd ci
   ```

2. **Physical iPhone:** Sign in to the Expo CLI with your own Expo account.
   Open Expo Go, tap the account icon and sign in with the **same account**.
   Allow Local Network access on the phone.
   See [Expo's iOS setup guide](https://docs.expo.dev/get-started/set-up-your-environment/?device=physical&mode=expo-go&platform=ios).

   ```powershell
   npx.cmd expo login
   ```

3. Connect the phone and computer to the same Wi-Fi network. Start Metro
   and keep the terminal open.

   ```powershell
   npm.cmd start
   ```

4. On **Android**, use the QR scanner in Expo Go. On **iPhone**, scan
   with Camera and open the link in Expo Go. The home screen shows the
   level and difficulty controls. Press Ctrl+C in the terminal to stop Metro.

If the phone cannot connect, check that the network allows communication
between devices and that the firewall permits Node.js on the local network.
See [Expo connection troubleshooting](https://docs.expo.dev/troubleshooting/development-server-connection/).

For a configured Android emulator, run `npm.cmd run android`. The iOS
Simulator requires macOS and Xcode. On macOS or Linux use `npm` and `npx`
in place of `npm.cmd` and `npx.cmd`.

## Rules and controls

- Choose any level from 1 to 200 using the scrollable picker or quick jumps.
  Choose a difficulty and tap **Start Game**. The level determines who starts.
- All chest values are visible in one horizontally scrollable row. The
  participants alternate turns. Tap a highlighted end chest or use **Take
  Left** or **Take Right**. Both buttons stay fixed while the row scrolls,
  including on 100-chest levels.
- Each turn removes one endpoint and adds its gold to the acting participant's
  score. The interior chests stay in order. With one chest left, either button
  takes it once. The computer moves automatically after about 500 ms.
- The screen shows both scores and whose turn it is. The last move ends the
  game. The higher score wins and equal scores give a draw.
- **Restart** and **Play Again** restore the same opening. **Main Menu**
  lets you change levels or opponents. Sessions are kept in memory.

**Quick demonstration:** Level 2 starts with the computer. Choose Hard, wait
for its move and open **Why This Chest?**. Try Level 99 for a computer-first
game with 100 chests.

## Deterministic levels

For level `L`, the number of chests is

```text
n = min(100, 4 + 2 * floor((L - 1) / 2))
```

| Levels | Chests | Inclusive gold range |
| --- | ---: | ---: |
| 1–2 | 4 | 1–8 |
| 3–4 | 6 | 1–12 |
| 5–6 | 8 | 1–16 |
| 95–96 | 98 | 1–196 |
| 97–200 | 100 | 1–200 |

Each level number seeds a fresh SplitMix32 generator. The first draw selects
the starting participant. A partial Fisher-Yates shuffle of 1 through 2n
selects n distinct integers in random order. Rejection sampling avoids
modulo bias. Values may recur in other levels. Replays and difficulty changes
preserve both the opening sequence and the starter. Easy's later moves can vary.

## Opponent algorithms

- **Easy — Random.** A uniform draw below 0.5 selects Left. Otherwise the
  computer selects Right. The choice is independent of chest values.
- **Medium — Greedy.** Take the larger visible endpoint without looking ahead.
- **Hard — Dynamic Programming.** Compare the two achievable score differences
  assuming optimal subsequent play by both participants. Choose the larger.

Medium and Hard choose Left on ties. All three record Left for a singleton.

### Interval recurrence

Let `A` be the original sequence. For inclusive indices `i` and `j`,
`DP[i][j]` is the maximum gold difference the participant to move can
achieve over the other participant on that interval.

```text
DP[i][i] = A[i]
leftDifference  = A[i] - DP[i+1][j]     for i < j
rightDifference = A[j] - DP[i][j-1]     for i < j
DP[i][j] = max(leftDifference, rightDifference)
```

Taking an endpoint leaves the next turn to the opponent, so the opponent's
best remaining advantage is subtracted. Fill all singletons first, then
intervals of increasing length. Each shorter interval is ready when needed.
A Hard session reuses the same private table for every move.

### Why This Chest?

After each Hard computer move, this screen shows the saved **pre-move**
sequence, both endpoint values, both candidate differences and the chosen
side. Positive values favor the computer, negative values favor the player,
and zero means equal gold on the remaining interval. Earlier scores are
excluded, so the final game margin may differ. The latest explanation
remains available on the result screen.

Opening the explanation pauses a pending response. **Close** or Android Back
resumes play with a fresh delay. Restarting clears the saved decision.

### Assignment control example

The computer starts with `[4, 8, 1, 3]`. Greedy takes 4 and exposes 8.
Hard compares the following two openings.

| Opening | Calculation | Computer advantage |
| --- | --- | ---: |
| Left, 4 gold | `4 - DP[1][3] = 4 - 6` | -2 |
| Right, 3 gold | `3 - DP[0][2] = 3 - (-3)` | +6 |

Hard takes 3. Whether the player takes 4 or 1, the computer next takes 8.
The computer collects 11 and the player collects 5. The example is a
controlled fixture, separate from the numbered levels. To run both branches
through the game engine and interface, use

```powershell
npm.cmd test -- tests/session-integration.test.tsx -t "professor replay"
```

## Complexity

Here n is the original chest count. Space includes the opponent's private
storage. A random draw is assumed to take constant time.

| Opponent | Preprocessing time | Auxiliary space | Decision time |
| --- | ---: | ---: | ---: |
| Random | O(1) | O(1) | O(1) |
| Greedy | O(1) | O(1) | O(1) |
| Dynamic Programming | O(n²) | O(n²) | O(1) |

Generation takes expected O(n) time and O(n) space. Hard computes
n(n+1)/2 valid intervals in an n by n table. A decision reads at most
two entries and uses O(1) additional space.

The engine copies h previous history entries and r remaining values into
each immutable snapshot. An accepted move costs O(h + r + 1) time and
additional space. A full game takes O(n²) time. With only the current
snapshot, live session storage is O(n) for Easy and Medium and O(n²) for
Hard. Retaining every snapshot can consume O(n²) space in any mode.
Rendering a row of r chests takes O(r) time and UI space.

## Project structure

| Path | Responsibility |
| --- | --- |
| `index.ts`, `App.tsx` | Expo entry point, menu choices and session creation |
| `src/level-generation/` | Deterministic levels via `getLevel` and `getAllLevels` |
| `src/algorithms/` | Opponent factory, endpoint strategies and interval validation |
| `src/game/` | Sessions, immutable moves, scoring, results and explanations |
| `src/types/` | Shared TypeScript contracts |
| `src/screens/` | Home, gameplay, results, explanation and turn scheduling |
| `src/components/` | Controls, styles and original inline SVG artwork |
| `tests/` | Jest suites, independent minimax oracle and integration tests |

## Commands and verification

Run these commands from the folder containing `package.json`.

| Command | Purpose |
| --- | --- |
| `npm.cmd ci` | Install dependencies from the lockfile |
| `npm.cmd start` | Start Metro for Expo Go |
| `npm.cmd run android` | Launch on a configured Android target |
| `npm run ios` | Launch the iOS Simulator on macOS |
| `npm.cmd run typecheck` | Run strict TypeScript checking |
| `npm.cmd run lint` | Run ESLint |
| `npm.cmd test` | Run all Jest suites serially |
| `npx.cmd expo install --check` | Check SDK dependency compatibility |

**Automated results:** 13 suites passed, 302 tests passed, 0 failed and
0 skipped. TypeScript and ESLint passed. The tests compare Hard with an
independent exhaustive minimax oracle on small inputs and a separate
guaranteed-gold calculation across 689,344 generated intervals. They also
simulate 600 complete games, covering all 200 levels in all three modes.

**Device evidence:** The project author reported completing all eight manual
test groups on a physical iPhone, including all three modes, Level 200 with
100 chests, scrolling, fixed controls, four-digit scores, Hard explanations,
restart and returning from the iOS home screen. Android and iOS development
bundles were generated successfully. **Physical Android testing remains
unverified.**
