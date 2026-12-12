import { createOpponent, type Decision, type Difficulty, type HardDecision } from '../algorithms';
import { getLevel } from '../level-generation';
import type { GameSession } from '../types/game';
import type { Level } from '../types/level';
import { initialState, takeChest } from './state';

export type { Explanation, GameSession, GameState, Move, Participant, Result } from '../types/game';

export function createGame(levelNumber: number, difficulty: Difficulty, random?: () => number): GameSession {
  return session(getLevel(levelNumber), difficulty, random);
}

/** Use an explicit configuration for controlled games, including short fixtures. */
export function createCustomGame(level: Level, difficulty: Difficulty, random?: () => number): GameSession {
  const { levelNumber, startingPlayer, chests } = level;
  if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > 200 ||
      (startingPlayer !== 'Computer' && startingPlayer !== 'Player') ||
      !Array.isArray(chests) || chests.length < 1 || chests.length > 100) {
    throw new RangeError('Invalid custom level configuration.');
  }
  const copy = Object.freeze([...chests]);
  let total = 0;
  for (const value of copy) {
    total += value;
    if (!Number.isSafeInteger(value) || value < 1 || !Number.isSafeInteger(total)) {
      throw new RangeError('Chest values and their sum must be positive safe integers.');
    }
  }
  return session({ levelNumber, startingPlayer, chests: copy }, difficulty, random);
}

function isHardDecision(move: Decision): move is HardDecision {
  return 'leftDifference' in move;
}

function session(initial: Level, difficulty: Difficulty, random?: () => number): GameSession {
  let level = initial;
  let opponent = createOpponent(difficulty, level.chests, random);
  let state = initialState(level, difficulty);

  function reset(next: Level, mode: Difficulty) {
    // Validate the replacement before changing any part of the current game.
    const replacement = createOpponent(mode, next.chests, random);
    level = next;
    opponent = replacement;
    state = initialState(level, mode);
    return state;
  }

  return {
    getState: () => state,
    playerMove(side) {
      if (state.turn !== 'Player') throw new Error('No active Player turn.');
      if (side !== 'Left' && side !== 'Right') throw new RangeError('Invalid chest side.');
      state = takeChest(state, side, state.explanation);
      return state;
    },
    computerMove() {
      if (state.turn !== 'Computer') throw new Error('No active Computer turn.');
      const decision = opponent.decide(state.left, state.right);
      const explanation = isHardDecision(decision)
        ? Object.freeze({ ...decision, remaining: state.remaining, moveNumber: state.history.length + 1 })
        : null;
      state = takeChest(state, decision.side, explanation);
      return state;
    },
    restart() {
      state = initialState(level, state.difficulty);
      return state;
    },
    changeDifficulty: mode => reset(level, mode),
    changeLevel: number => reset(getLevel(number), state.difficulty),
  };
}
