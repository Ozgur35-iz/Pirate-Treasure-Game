import type { Difficulty, HardOpponent, Opponent } from '../types/opponent';
import { createDynamicProgramming } from './dynamic-programming';
import { createGreedy } from './greedy';
import { createRandom } from './random';

export type { Decision, Difficulty, HardDecision, HardOpponent, Opponent, Side } from '../types/opponent';

export function createOpponent(difficulty: 'Hard', chests: readonly number[]): HardOpponent;
export function createOpponent(
  difficulty: Difficulty, chests: readonly number[], random?: () => number
): Opponent;
export function createOpponent(
  difficulty: Difficulty, chests: readonly number[], random = Math.random
): Opponent {
  if (chests.length === 0) throw new RangeError('At least one chest is required.');

  switch (difficulty) {
    case 'Easy':
      return createRandom(chests, random);
    case 'Medium':
      return createGreedy(chests);
    case 'Hard':
      return createDynamicProgramming(chests);
    default:
      throw new RangeError('Unsupported difficulty.');
  }
}
