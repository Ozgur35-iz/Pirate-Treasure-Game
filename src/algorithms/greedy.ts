import type { Opponent } from '../types/opponent';
import { validateInterval } from './interval';

export function createGreedy(chests: readonly number[]): Opponent {
  return {
    decide(left, right) {
      validateInterval(chests.length, left, right);
      return chests[left] >= chests[right]
        ? { side: 'Left', selectedValue: chests[left] }
        : { side: 'Right', selectedValue: chests[right] };
    },
  };
}
