import { createOpponent } from '../src/algorithms';
import { minimax } from './minimax-oracle';

function* permutations(prefix: number[] = []): Generator<number[]> {
  if (prefix.length) yield prefix;
  for (let value = 1; value <= 6; value++) {
    if (!prefix.includes(value)) yield* permutations([...prefix, value]);
  }
}

function verify(values: number[]) {
  const hard = createOpponent('Hard', values);
  const greedy = createOpponent('Medium', values);
  let count = 0;
  for (let i = 0; i < values.length; i++) {
    for (let j = i; j < values.length; j++) {
      const expected = minimax(values.slice(i, j + 1));
      const side = expected.left === expected.optimal ? 'Left' : 'Right';
      const move = hard.decide(i, j);
      const best = Math.max(values[i], values[j]);
      const immediate = greedy.decide(i, j);
      if (hard.difference(i, j) !== expected.optimal ||
          move.leftDifference !== expected.left || move.rightDifference !== expected.right ||
          move.side !== side || move.selectedValue !== values[side === 'Left' ? i : j] ||
          immediate.selectedValue !== best || immediate.side !== (values[i] === best ? 'Left' : 'Right')) {
        throw new Error(JSON.stringify({ values, i, j, expected, move, immediate }));
      }
      count++;
    }
  }
  return count;
}

test('checks every interval of every distinct ordered sample from 1 through 6', () => {
  const seen = new Set<string>();
  let intervals = 0;
  for (const values of permutations()) {
    seen.add(values.join(','));
    intervals += verify(values);
  }
  expect(seen.size).toBe(1956);
  expect(intervals).toBe(30336);
});

test('checks deterministic permutations of lengths 7 through 10', () => {
  let intervals = 0;
  for (let n = 7; n <= 10; n++) {
    intervals += verify(Array.from({ length: n }, (_, i) => 1 + (11 * i + 3) % n));
  }
  expect(intervals).toBe(164);
  expect(() => minimax(Array(11).fill(1))).toThrow(RangeError);
  expect(() => minimax([])).toThrow(RangeError);
});

test.each([
  { values: [2, 9, 2], difference: -5 },
  { values: [7, 7], difference: 0 },
  { values: [6, 1, 6], difference: 1 },
])('checks tied endpoints and optimal difference $difference', ({ values, difference }) => {
  verify(values);
  expect(minimax(values).optimal).toBe(difference);
  expect(createOpponent('Hard', values).decide(0, values.length - 1).side).toBe('Left');
});
