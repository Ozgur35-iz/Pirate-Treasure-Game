import { createOpponent, type Difficulty } from '../src/algorithms';
import { minimax } from './minimax-oracle';

test.each(['Left', 'Right'] as const)('professor game with Player taking %s', response => {
  const values = [4, 8, 1, 3];
  const hard = createOpponent('Hard', values);
  expect(createOpponent('Medium', values).decide(0, 3)).toEqual({ side: 'Left', selectedValue: 4 });
  expect(minimax(values)).toEqual({ left: -2, right: 6, optimal: 6 });
  expect(hard.difference(0, 3)).toBe(6);
  expect(hard.decide(0, 3)).toMatchObject({
    side: 'Right', selectedValue: 3, leftDifference: -2, rightDifference: 6,
  });
  expect(minimax([4, 8, 1])).toEqual({ left: -3, right: -3, optimal: -3 });

  let left = 0;
  let right = 3;
  const scores = [0, 0];
  const moves: number[] = [];
  for (let turn = 0; left <= right; turn++) {
    const side = turn === 1 ? response : hard.decide(left, right).side;
    const taken = values[side === 'Left' ? left++ : right--];
    scores[turn % 2] += taken;
    moves.push(taken);
  }
  expect(moves).toEqual(response === 'Left' ? [3, 4, 8, 1] : [3, 1, 8, 4]);
  expect(scores).toEqual([11, 5]);
  expect(scores[0] - scores[1]).toBe(6);
});

test('Easy splits a fixed grid evenly regardless of endpoint values', () => {
  for (const values of [[1, 99], [99, 1], [5, 5]]) {
    let draw = 0;
    const easy = createOpponent('Easy', values, () => draw);
    const counts = { Left: 0, Right: 0 };
    for (let k = 0; k < 1024; k++) {
      draw = k / 1024;
      const { side } = easy.decide(0, 1);
      expect(side).toBe(k < 512 ? 'Left' : 'Right');
      counts[side]++;
    }
    expect(counts).toEqual({ Left: 512, Right: 512 });
  }
});

test('caller edits affect borrowed inputs but cannot invalidate the Hard snapshot', () => {
  const values = [4, 8, 1, 3];
  const easy = createOpponent('Easy', values, () => 0);
  const medium = createOpponent('Medium', values);
  const hard = createOpponent('Hard', values);
  values[0] = 2;
  expect(easy.decide(0, 3)).toEqual({ side: 'Left', selectedValue: 2 });
  expect(medium.decide(0, 3)).toEqual({ side: 'Right', selectedValue: 3 });
  values.length = 0;
  expect(hard.decide(0, 3)).toMatchObject({ leftValue: 4, rightValue: 3, rightDifference: 6 });
  expect(hard.difference(0, 3)).toBe(6);
});

test('rejects invalid inputs before drawing or indexing the table', () => {
  const draw = jest.fn(() => 0);
  const values = [1, 2];
  const hard = createOpponent('Hard', values);
  for (const mode of ['Easy', 'Medium', 'Hard'] as const) {
    expect(() => createOpponent(mode, [])).toThrow(RangeError);
    const opponent = createOpponent(mode, values, draw);
    for (const [left, right] of [[1, 0], [-1, 0], [0, 2], [0.1, 1], [0, 0.9], [NaN, 1], [0, Infinity]]) {
      expect(() => opponent.decide(left, right)).toThrow(RangeError);
      expect(() => hard.difference(left, right)).toThrow(RangeError);
    }
  }
  expect(draw).not.toHaveBeenCalled();
  expect(() => createOpponent('hard' as Difficulty, values)).toThrow(RangeError);
});
