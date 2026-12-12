/// <reference types="node" />
import { createHash } from 'node:crypto';

import { createOpponent } from '../src/algorithms';
import { getAllLevels } from '../src/level-generation';

const fingerprint = '091fc671b509d0198a9358090e85e1609073dce625c66c363e59287b10a8f096';

test('checks all modes against guaranteed gold and preserves the level fingerprint', () => {
  const levels = getAllLevels();
  const before = JSON.stringify(levels);
  expect(createHash('sha256').update(before).digest('hex')).toBe(fingerprint);
  expect(levels).toHaveLength(200);
  let count = 0;
  for (const { chests, levelNumber } of levels) {
    const easy = createOpponent('Easy', chests, () => 0.75);
    const medium = createOpponent('Medium', chests);
    const hard = createOpponent('Hard', chests);
    const n = chests.length;
    const gold = Array.from({ length: n }, () => new Float64Array(n));

    // Evaluate a full pair of moves. The opponent leaves us the smaller
    // guaranteed gold total on our next turn. Empty intervals contribute zero.
    for (let i = n - 1; i >= 0; i--) {
      let sum = 0;
      for (let j = i; j < n; j++) {
        sum += chests[j];
        const middle = j - i < 2 ? 0 : gold[i + 1][j - 1];
        const leftGold = chests[i] + (j - i < 2 ? 0 : Math.min(gold[i + 2][j], middle));
        const rightGold = chests[j] + (j - i < 2 ? 0 : Math.min(middle, gold[i][j - 2]));
        gold[i][j] = Math.max(leftGold, rightGold);

        const random = easy.decide(i, j);
        const greedy = medium.decide(i, j);
        const move = hard.decide(i, j);
        const optimal = hard.difference(i, j);
        const takeLeft = leftGold >= rightGold;
        if (random.side !== (i === j ? 'Left' : 'Right') || random.selectedValue !== chests[j] ||
            greedy.side !== (chests[i] >= chests[j] ? 'Left' : 'Right') ||
            greedy.selectedValue !== Math.max(chests[i], chests[j]) ||
            move.left !== i || move.right !== j ||
            move.leftValue !== chests[i] || move.rightValue !== chests[j] ||
            move.leftDifference !== 2 * leftGold - sum || move.rightDifference !== 2 * rightGold - sum ||
            optimal !== 2 * gold[i][j] - sum || move.side !== (takeLeft ? 'Left' : 'Right') ||
            move.selectedValue !== chests[takeLeft ? i : j]) {
          throw new Error(JSON.stringify({ levelNumber, i, j, random, greedy, move, optimal, leftGold, rightGold, sum }));
        }
        count++;
      }
    }
  }
  expect(count).toBe(689344);
  expect(JSON.stringify(levels)).toBe(before);
  expect(JSON.stringify(getAllLevels())).toBe(before);
});
