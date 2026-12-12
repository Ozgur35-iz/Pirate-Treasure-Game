import type { Opponent } from '../types/opponent';
import { validateInterval } from './interval';

export function createRandom(chests: readonly number[], random: () => number): Opponent {
  return {
    decide(left, right) {
      validateInterval(chests.length, left, right);
      const takeLeft = left === right || random() < 0.5;
      return {
        side: takeLeft ? 'Left' : 'Right',
        selectedValue: chests[takeLeft ? left : right],
      };
    },
  };
}
