# Pirate Treasure project status

**Phase 12 complete. The verified source ZIP is ready for manual upload to UBS.**
The submission has not been uploaded. The assignment deadline is 21 December
2026. The handout also announces a review during the final week of the term.

Phase 12 was validated on 2026-12-12 in the working tree based on `1d3518f`.
See [README.md](README.md) for setup and [AGENTS.md](AGENTS.md) for project rules.

## Completed phases

| Phase | Delivered | Evidence |
| --- | --- | --- |
| 1. Project setup | Expo SDK 58, React Native, strict TypeScript, npm, ESLint, Jest and title screen | `eb34b2c` |
| 2. Level generation | 200 deterministic, immutable levels and shared types | `c6d5dc1` |
| 3. Opponent algorithms | Random, Greedy and bottom-up interval DP with decision details | `df90090` |
| 4. Independent verification | Test-only minimax oracle, guaranteed-gold reference and fingerprint checks | `672aba9` |
| 5. Game engine and state management | Isolated sessions, turns, scores, results, history, explanations and resets | `b524db4` |
| 6. Core Mobile UI | Home, all levels and modes, scrolling chests, fixed actions, automatic Computer moves and results | `a000fbc` |
| 7. DP Decision Explanation UI | Hard-only saved decision screen with pause and resume | `39a164f` |
| 8. Pirate Theme and Visual Design | Storm backdrop, original crest, plunder chests and themed screens | `6430791` |
| 9. Integration and Edge Case Testing | App journeys, timing, themed controls and complete 100-move UI game | `48d0682` |
| 10. Physical Mobile Device Testing | All eight manual groups completed by the user on iPhone. Android pending | User report and 159-second recording summary below |
| 11. Final Code Review and Quality Assurance | Compliance, regression and repository hygiene review | Review findings and automated checks below |
| 12. Final Documentation and ZIP Submission Package | Professor-facing README, explicit manifest, independent install and validation | Archive record below |

## Phase 12 submission record

Reviewed all three pages of the original 2026 Assignment 3 PDF, including the
control diagram and submission instructions. The requirements match the
compliance matrix below. The figure illustrates the control position as Level 1.
The numbered levels use deterministic generation. The exact computer-first
`[4, 8, 1, 3]` example is available through the test command in README.md.
The handout allows individual or two-person work and AI tools. It specifies a
source ZIP via UBS, with no separate binary, report or handout required.

The root-level assignment PDF `ceng301_odev3 (2).pdf` is intentionally
excluded from Git and retained locally. This ignore rule was added after
packaging. The verified submission ZIP remains unchanged.

- `../Pirate-Treasure.zip` contains 42 files under `Pirate-Treasure/`, totaling
  174,733 bytes compressed including ZIP metadata. SHA-256 is
  `a415ec70132262cec1586d04be901bc3d7e305ea8f38500e3bfc74a026a42649`.
- The explicit manifest includes nine root files, 19 source files and 14 test
  files including the oracle. Artwork is inline SVG. No internal development
  documents, PDF, media, secrets, Git data, dependencies, caches or build
  artifacts were packaged. ZIP CRC, file list and byte comparisons passed
  before and after testing. No local machine paths were found in submitted files.
- A fresh temporary extraction outside the repository started without
  node_modules and with NODE_PATH cleared. Real `npm.cmd ci` on Windows with
  Node 26.13.1 and npm 11.20.0 installed 1,246 packages and audited 1,247.
  All 15 direct packages resolved locally. npm reported 25 moderate vulnerabilities,
  deprecation warnings and an install-script warning for @parcel/watcher.
  No dependency changes or audit fixes were applied.
- Both the workspace and extraction passed strict type checking, lint and all
  302 tests across 13 suites with zero failures or skips. The extraction also
  passed Expo compatibility and the original level fingerprint check. Metro
  started from the extracted folder with a cleared cache. Android (892 modules)
  and iOS (891 modules) served HTTP 200. Physical Android remains unverified.

## Phase 11 review findings

Reviewed the production source, test suites, configuration, dependency metadata
and documentation against the invariants in AGENTS.md and the matrix below.

- **Critical and major:** None identified. No changes to application behavior,
  public APIs, algorithms, level data, visuals or dependencies.
- **Minor, corrected:** The previous ignore patterns missed `.env.local`,
  `.env.development`, `.env.production` and `release.keystore`. Updated
  `.gitignore` to cover environment variants and keystores while allowing
  `.env.example`. All seven sensitive filename probes and the template exception
  passed with `git check-ignore --no-index` after the correction.
- **Optional improvement:** Check large font settings on narrow devices before
  considering layout changes. No overflow was reproduced during this review.
- The tracked-file scan found no obvious embedded credentials, machine-specific
  paths, debug logging, temporary files or generated bundles. Local Expo state
  and installed packages are ignored. A pattern scan cannot exclude every secret.
- Direct manifest and lockfile entries match. All locked download URLs point
  to the npm registry with no embedded credentials. The installed direct
  dependency tree passed `npm.cmd ls --depth=0`. The offline `npm ci` dry run
  passed with scripts disabled. A clean reinstall was not performed.

## Latest automated validation

| Command | Result |
| --- | --- |
| `npm.cmd run typecheck` | Passed, zero TypeScript errors |
| `npm.cmd run lint` | Passed, zero ESLint errors or warnings |
| `npm.cmd test` | 13 suites passed. 302 tests passed, 0 failed, 0 skipped |
| TypeScript with unused local and parameter checks | Passed |
| `npx.cmd expo install --check` | Dependencies are up to date |
| `git diff --check` | Passed |
| Metro development bundles | Android and iOS returned HTTP 200 and included the themed components |

The following counts describe cases inside the Jest tests.

- The two integration suites add 12 tests. App journeys cover Easy victory,
  Medium defeat, Hard draw, replay, changing level and mode, and starting levels
  1, 2, 3, 4, 95, 96, 97, 99, 100 and 200. Level 99 Hard completed 100 moves
  through GameScreen with both fixed actions present at every turn. The scripted
  Player took alternating ends and finished with 3,871 gold to the Computer's 6,211.
- Fake timers cover repeated restarts and explanation opening at 499 ms,
  fresh delays on close, leaving for another session and Strict Mode unmount.
  Batched events cover repeated, alternating and mixed chest/button presses.
  Both professor branches compare the UI with history and independent minimax.
- `tests/theme.test.ts` checks seven opaque text and background pairs for at
  least 4.5:1 contrast and minimum button and chest dimensions of 48 by 48.
- `tests/explanation-ui.test.tsx` checks the professor's opening, signed
  differences, ties, a singleton, 100 saved chests, navigation, reset and timers.
  The new independent fixture `[13, 138, 29]` verifies two displayed -96
  differences and a recorded Left choice of 13 despite the larger right chest.
  This fixture does not identify the exact interval in the iPhone recording.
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

## Assignment compliance matrix checked against the original PDF in Phase 12

All checks below passed at the source and automated-test level. Paths in the
second column are relative to `src/`. Test names are relative to `tests/`.

| Requirement | Production source | Verification |
| --- | --- | --- |
| Exactly 200 unlocked levels | `screens/HomeScreen.tsx`, `level-generation/index.ts` | `app-integration.test.tsx` checks 200 ordered, enabled choices and starts ten boundary levels |
| Chest count formula and cap | `level-generation/index.ts` | `level-generation.test.ts` checks all counts and the 96/97 transition |
| Distinct integers in 1 through 2n | `level-generation/index.ts` | `level-generation.test.ts` checks range, integrality and set size |
| Same sequence and starter across modes and replays | `game/index.ts`, `level-generation/index.ts` | `session-integration.test.tsx` checks all 600 configurations and restarts. `level-verification.test.ts` pins the fingerprint |
| Random equal halves independent of values | `algorithms/random.ts` | `opponent-verification.test.ts` uses a fixed draw grid |
| Greedy takes the larger end, Left on ties | `algorithms/greedy.ts` | `exhaustive.test.ts`, `opponents.test.ts` |
| Hard bottom-up optimal differences, ties and table reuse | `algorithms/dynamic-programming.ts`, `game/index.ts` | `exhaustive.test.ts`, `level-verification.test.ts`, `opponents.test.ts` |
| Endpoint-only choices, including singleton and completion | `components/ChestRow.tsx`, `game/state.ts` | `game-ui.test.tsx`, `game.test.ts`, `session-integration.test.tsx` |
| Alternating turns, scoring and conservation | `game/index.ts`, `game/state.ts`, `screens/useGameSession.ts` | `game-simulation.test.ts`, `session-integration.test.tsx` |
| Win, loss and draw | `game/state.ts`, `screens/GameScreen.tsx` | `app-integration.test.tsx` completes all three modes from Home |
| Hard pre-move history, candidate differences and wording | `game/index.ts`, `screens/ExplanationScreen.tsx` | `session-integration.test.tsx` checks original indices, values, actions and intervals. `explanation-ui.test.tsx` covers signs, ties, singleton and reset |
| Fixed endpoint actions and horizontal rows at 100 chests | `screens/GameScreen.tsx`, `components/ChestRow.tsx`, `screens/ExplanationScreen.tsx` | `App.test.tsx`, `session-integration.test.tsx`, `explanation-ui.test.tsx` check structure and action states |
| Safe areas, SVG touch exclusion, endpoint labels and contrast | `../App.tsx`, `components/Maritime.tsx`, `components/Button.tsx`, `components/styles.ts` | `app-integration.test.tsx`, `theme.test.ts` check rendered properties and style values |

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

**Phase 10 was performed by the user on a physical iPhone.** The user completed
all eight manual test groups and supplied a 159-second screen recording.
According to the supplied review of the frames, the recording covered level and
difficulty selection, Easy, Medium and Hard play, Computer-first play, Level 200
with 100 chests, horizontal scrolling, persistent endpoint controls, four-digit
scores and Hard explanations. It showed Left chosen for equal -96 differences,
restart with score reset, switching levels and continuing after returning from
the iOS home screen. No obvious functional or visual defect was reported in
the reviewed frames. Codex did not independently test the device or measure
frame rates. Metro bundling does not verify native Android behavior.

- The user reported the Phase 1 iOS title check and all five Phase 6 manual
  test groups on a physical iPhone, including the home screen, Level 1 Medium
  gameplay, Level 200 Medium rendering with 100 chests, fixed endpoint controls
  and the game result screen.
- The user reported completing the Phase 7 and 8 iPhone manual test groups
  and provided screenshot descriptions. Phase 8 evidence covers the themed home,
  Level 1 Medium, Level 100 Hard with 99 chests after the Computer opening,
  the themed Hard explanation and a Hard victory. These reports do not independently
  establish Level 200 device coverage. No physical checks were performed in Phase 9.
- Physical Android testing remains pending. Verify Android Back (mocked in Jest),
  native touch handling, insets, scrolling performance and rapid interactions on devices.
  Inspect small widths and large system text for wrapping in the fixed-width level
  buttons, paired score and candidate panels, and three-digit endpoint actions.
  The rendered tree verifies hierarchy and text, not pixel fit or frame rate.
- Sessions are in memory.

## Upcoming work and remaining roadmap

| Phase | Status |
| --- | --- |
| 6. Core Mobile UI | Complete, automated checks passed |
| 7. DP Decision Explanation UI | Complete, automated checks passed |
| 8. Pirate Theme and Visual Design | Complete, automated checks and both Metro bundles passed |
| 9. Integration and Edge Case Testing | Complete, automated checks passed |
| 10. Physical Mobile Device Testing | User completed iPhone testing. Physical Android pending |
| 11. Final Source Code Review and Bug Fixes | Complete |
| 12. README and ZIP Submission Package | Complete, clean extraction and installation verified |
| 13. Oral Assessment Preparation | Pending |
