# Project Overview

Pirate Treasure is a university Algorithm Analysis and Design assignment for
Android and iOS. It uses React Native, Expo, TypeScript, npm and Jest.

# Development Rules

- Read [PROJECT_STATUS.md](PROJECT_STATUS.md) before starting each task. Inspect
  the relevant source, types, tests and documentation before implementing changes.
- Keep the entire project in English, including UI text, identifiers, comments,
  filenames, tests and documentation.
- Maintain strict TypeScript and modular architecture. Keep level generation,
  opponent algorithms and game sessions independent of the UI.
- Preserve working functionality and public API contracts.
- Avoid unnecessary dependencies and unrelated refactoring.
- Do not introduce a backend or database.
- Implement only the requested phase and stop at its boundary.

# Git Rules

- The user manages Git manually. Never stage files, create commits or push changes.
- After each phase, suggest an English commit message without a phase number.

# Assignment Invariants

- Preserve exactly 200 deterministic levels numbered 1 through 200. For level
  `L`, the chest count is `min(100, 4 + 2 * floor((L - 1) / 2))`.
- Preserve the level-number seed, SplitMix32 draw order, starting participant,
  rejection sampling and partial Fisher-Yates shuffle. Each level contains
  `n` distinct integers from 1 through `2n`. Keep the original arrangement and
  starter identical across difficulties and replays.
- Preserve the SHA-256 of `JSON.stringify(getAllLevels())` as checked by
  `tests/level-verification.test.ts` during regression testing.

  `091fc671b509d0198a9358090e85e1609073dce625c66c363e59287b10a8f096`

- Keep the original chest sequence immutable. Use inclusive, zero-based left
  and right boundaries. Each accepted move takes one endpoint and conserves gold.
- Easy (Random) chooses Left for draws below 0.5 and Right otherwise, independent
  of value. Medium (Greedy) takes the larger endpoint. Hard uses bottom-up
  interval Dynamic Programming to maximize the current participant's score
  difference under optimal play. Break Medium and Hard ties to the left.
  All opponents choose Left for a singleton.
- Reuse the precomputed DP table throughout a Hard game. Preserve the latest
  Hard computer explanation with its pre-move sequence, original boundaries,
  endpoint values, candidate differences, selection and move number. Differences
  cover the remaining interval only. Keep the explanation through Player moves
  and completion. Clear it on restart or configuration change.
- Preserve the professor's control example. With Computer starting on
  `[4, 8, 1, 3]`, Greedy takes 4 on the left. Hard evaluates Left at -2 and
  Right at +6, takes 3 on the right, then takes 8 after either Player response.
  Computer wins 11-5.

# Assignment UI Requirements

- Make every level selectable with all three opponent modes.
- Clearly display both scores, the current turn and the selectable endpoints.
- Display chests in a single horizontally scrollable sequence.
- Keep both endpoint actions easily accessible even on 100-chest levels.
- Hard mode must provide a "Why This Chest?" view showing the saved pre-move
  sequence, both candidate score differences and the selected endpoint.

# Validation Rules

Add meaningful automated tests for new behavior and preserve existing
regression tests. Run all three commands from the repository root after implementation.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
```

Report only validation actually performed. Separate automated results from
physical device testing. Report accurate time and space complexity, including
preprocessing, individual decisions and state copying where applicable.

# Documentation

- Read `PROJECT_STATUS.md` before every task and update it after completing each phase.
- Update `README.md` when usage, architecture or public APIs change.
- Update `AGENTS.md` only on explicit request or when the user has approved a
  permanent project rule.

# Completion Report

Include the implementation summary, technical decisions, files created or
modified, public API changes if applicable, actual validation results, passed,
failed and skipped test counts, relevant verification findings, limitations,
unresolved issues and a suggested English commit message.
