import { createOpponent, type Difficulty } from '../src/algorithms';
import { getLevel } from '../src/level-generation';

const example = Object.freeze([4, 8, 1, 3]);

describe('Easy', () => {
  test.each([
    [0, 'Left'], [0.49999, 'Left'], [0.5, 'Right'], [0.99999, 'Right'],
  ] as const)('draw %f selects %s independently of values', (draw, side) => {
    for (const values of [[9, 1], [1, 9]]) {
      expect(createOpponent('Easy', values, () => draw).decide(0, 1)).toEqual({
        side, selectedValue: values[side === 'Left' ? 0 : 1],
      });
    }
  });

  test('a single chest needs no random draw', () => {
    const random = jest.fn(() => 0.9);
    expect(createOpponent('Easy', example, random).decide(2, 2))
      .toEqual({ side: 'Left', selectedValue: 1 });
    expect(random).not.toHaveBeenCalled();
  });
});

describe('Medium', () => {
  test('takes 4 in the professor example despite the interior 8', () => {
    expect(createOpponent('Medium', example).decide(0, 3))
      .toEqual({ side: 'Left', selectedValue: 4 });
  });

  test('takes the greater right endpoint within a subinterval', () => {
    expect(createOpponent('Medium', example).decide(2, 3))
      .toEqual({ side: 'Right', selectedValue: 3 });
  });

  test('takes the left endpoint on ties and singletons', () => {
    const opponent = createOpponent('Medium', [2, 7, 2]);
    expect(opponent.decide(0, 2)).toEqual({ side: 'Left', selectedValue: 2 });
    expect(opponent.decide(1, 1)).toEqual({ side: 'Left', selectedValue: 7 });
  });
});

describe('Hard', () => {
  const hard = createOpponent('Hard', example);

  test('explains both choices for the computer opening move', () => {
    expect(hard.decide(0, 3)).toEqual({
      left: 0, right: 3, leftValue: 4, rightValue: 3,
      leftDifference: -2, rightDifference: 6, side: 'Right', selectedValue: 3,
    });
    expect(hard.difference(0, 3)).toBe(6);
  });

  test('matches all ten valid professor table entries', () => {
    const rows = [[4, 4, -3, 6], [8, 7, 6], [1, 2], [3]];
    rows.forEach((row, i) => row.forEach((value, offset) => {
      expect(hard.difference(i, i + offset)).toBe(value);
    }));
  });

  test('preserves original indices and signed differences in subintervals', () => {
    expect(hard.decide(1, 3)).toEqual({
      left: 1, right: 3, leftValue: 8, rightValue: 3,
      leftDifference: 6, rightDifference: -4, side: 'Left', selectedValue: 8,
    });
    expect(hard.difference(0, 2)).toBe(-3);
  });

  test('one chest gives the same gain from either side', () => {
    expect(createOpponent('Hard', [7]).decide(0, 0)).toEqual({
      left: 0, right: 0, leftValue: 7, rightValue: 7,
      leftDifference: 7, rightDifference: 7, side: 'Left', selectedValue: 7,
    });
  });

  test('two chests can produce a zero difference and a left tie break', () => {
    const pair = createOpponent('Hard', [5, 5]);
    expect(pair.difference(0, 1)).toBe(0);
    expect(pair.decide(0, 1)).toMatchObject({
      side: 'Left', leftDifference: 0, rightDifference: 0,
    });
    expect(createOpponent('Hard', [1, 9]).decide(0, 1)).toMatchObject({
      side: 'Right', leftDifference: -8, rightDifference: 8,
    });
  });

  test('reuses the prepared table without repeating the maximization loop', () => {
    const max = jest.spyOn(Math, 'max');
    try {
      const prepared = createOpponent('Hard', example);
      const calls = max.mock.calls.length;
      prepared.decide(0, 3);
      prepared.decide(0, 2);
      prepared.difference(1, 2);
      const total = max.mock.calls.length;
      expect(calls).toBe(6);
      expect(total).toBe(calls);
    } finally {
      max.mockRestore();
    }
  });

  test('keeps prepared data isolated from other arrays and later edits', () => {
    const source = [...example];
    const prepared = createOpponent('Hard', source);
    source.reverse();
    const reversed = createOpponent('Hard', source);
    expect(reversed.decide(0, 3).side).toBe('Left');
    expect(prepared.decide(0, 3)).toEqual(hard.decide(0, 3));
  });

  test('supports every interval of a generated 100-chest level', () => {
    const { chests } = getLevel(97);
    expect(chests).toHaveLength(100);
    const prepared = createOpponent('Hard', chests);
    for (let left = 0; left < 100; left++) {
      for (let right = left; right < 100; right++) {
        const move = prepared.decide(left, right);
        expect(prepared.difference(left, right))
          .toBe(Math.max(move.leftDifference, move.rightDifference));
      }
    }
  });
});

test.each(['Easy', 'Medium', 'Hard'] as const)('%s preserves input and validates bounds', mode => {
  const values = [...example];
  const opponent = createOpponent(mode, values);
  opponent.decide(1, 3);
  expect(values).toEqual(example);
  expect(() => createOpponent(mode, [])).toThrow(RangeError);
  for (const [left, right] of [[-1, 2], [2, 1], [1, 4], [0.5, 2], [0, 1.5], [NaN, Infinity]]) {
    expect(() => opponent.decide(left, right)).toThrow(RangeError);
  }
});

test('rejects invalid table lookups and unsupported difficulty', () => {
  expect(() => createOpponent('Hard', example).difference(3, 2)).toThrow(RangeError);
  expect(() => createOpponent('Unknown' as Difficulty, example)).toThrow(RangeError);
});
