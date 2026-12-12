import type { HardOpponent } from '../types/opponent';
import { validateInterval } from './interval';

export function createDynamicProgramming(chests: readonly number[]): HardOpponent {
  // Keep endpoint values and their table together even if the caller edits its array.
  const values = [...chests];
  const n = values.length;
  const dp = Array.from({ length: n }, () => new Float64Array(n));

  for (let i = 0; i < n; i++) {
    dp[i][i] = values[i];
  }

  // The next interval's advantage belongs to the other participant.
  for (let length = 2; length <= n; length++) {
    for (let i = 0; i + length <= n; i++) {
      const j = i + length - 1;
      dp[i][j] = Math.max(values[i] - dp[i + 1][j], values[j] - dp[i][j - 1]);
    }
  }

  return {
    difference(left, right) {
      validateInterval(n, left, right);
      return dp[left][right];
    },
    decide(left, right) {
      validateInterval(n, left, right);
      const leftValue = values[left];
      const rightValue = values[right];
      const leftDifference = left === right ? leftValue : leftValue - dp[left + 1][right];
      const rightDifference = left === right ? rightValue : rightValue - dp[left][right - 1];
      const takeLeft = leftDifference >= rightDifference;
      return {
        left, right, leftValue, rightValue, leftDifference, rightDifference,
        side: takeLeft ? 'Left' : 'Right',
        selectedValue: takeLeft ? leftValue : rightValue,
      };
    },
  };
}
