import type { Difficulty, Side } from '../src/algorithms';
import { createCustomGame, createGame } from '../src/game';
import { getLevel } from '../src/level-generation';
import type { Level } from '../src/types/level';

const example: Level = { levelNumber: 1, chests: [4, 8, 1, 3], startingPlayer: 'Computer' };

test.each(['Easy', 'Medium', 'Hard'] as const)('initializes %s for both starters', mode => {
  for (const number of [1, 2, 200]) {
    const level = getLevel(number);
    const right = level.chests.length - 1;
    expect(createGame(number, mode).getState()).toEqual({
      ...level, difficulty: mode, turn: level.startingPlayer, left: 0, right,
      remaining: level.chests, leftValue: level.chests[0], rightValue: level.chests[right],
      playerScore: 0, computerScore: 0, history: [], status: 'Active', result: null, explanation: null,
    });
  }
});

test.each(['Left', 'Right'] as const)('professor example with Player choosing %s', side => {
  const medium = createCustomGame(example, 'Medium').computerMove();
  expect(medium.history[0]).toMatchObject({ side: 'Left', value: 4 });
  expect(medium.explanation).toBeNull();
  const game = createCustomGame(example, 'Hard');
  const start = game.getState();
  expect(start.explanation).toBeNull();
  const opening = game.computerMove();
  expect(opening).toMatchObject({
    remaining: [4, 8, 1], computerScore: 3, playerScore: 0, turn: 'Player',
    explanation: {
      remaining: [4, 8, 1, 3], left: 0, right: 3, leftValue: 4, rightValue: 3,
      leftDifference: -2, rightDifference: 6, side: 'Right', selectedValue: 3, moveNumber: 1,
    },
  });
  const reply = game.playerMove(side);
  expect(reply.explanation).toBe(opening.explanation);
  const third = game.computerMove();
  expect(third.explanation).toMatchObject({
    remaining: side === 'Left' ? [8, 1] : [4, 8], selectedValue: 8, moveNumber: 3,
  });
  expect(third.history[2].value).toBe(8);
  const end = game.playerMove('Left');
  expect(end).toMatchObject({
    status: 'Completed', playerScore: 5, computerScore: 11, turn: null,
    result: 'Computer', leftValue: null, rightValue: null, remaining: [],
  });
  expect(end.history).toHaveLength(4);
  expect(end.explanation).toBe(third.explanation);
  expect(game.restart()).toEqual(start);
});

test.each(['Left', 'Right'] as const)('takes a singleton exactly once from %s', side => {
  const game = createCustomGame({ ...example, chests: [7], startingPlayer: 'Player' }, 'Easy');
  const end = game.playerMove(side);
  expect(end).toMatchObject({ result: 'Player', playerScore: 7, turn: null, remaining: [] });
  expect(end.history).toEqual([{ moveNumber: 1, side, participant: 'Player', index: 0,
    value: 7, playerScore: 7, computerScore: 0 }]);
  expect(() => game.playerMove(side)).toThrow();
  expect(() => game.computerMove()).toThrow();
  expect(game.getState()).toBe(end);
});

test('final Hard move explains a draw', () => {
  const game = createCustomGame({ ...example, chests: [5, 5], startingPlayer: 'Player' }, 'Hard');
  game.playerMove('Right');
  expect(game.computerMove()).toMatchObject({
    status: 'Completed', turn: null, result: 'Draw', playerScore: 5, computerScore: 5,
    explanation: { remaining: [5], leftDifference: 5, rightDifference: 5, moveNumber: 2 },
  });
});

test('invalid actions preserve the snapshot and draw count', () => {
  const draw = jest.fn(() => 0.75);
  const game = createCustomGame(example, 'Easy', draw);
  const start = game.getState();
  expect(() => game.playerMove('Right')).toThrow();
  expect(game.getState()).toBe(start);
  expect(draw).not.toHaveBeenCalled();
  const next = game.computerMove();
  expect(next.history[0]).toMatchObject({ index: 3, side: 'Right', value: 3 });
  expect(next.explanation).toBeNull();
  expect(() => game.computerMove()).toThrow();
  expect(() => game.playerMove('Middle' as Side)).toThrow(RangeError);
  expect(() => game.changeLevel(201)).toThrow(RangeError);
  expect(() => game.changeDifficulty('Other' as Difficulty)).toThrow(RangeError);
  expect(game.getState()).toBe(next);
  expect(draw).toHaveBeenCalledTimes(1);
  game.playerMove('Right');
  game.computerMove();
  const final = game.playerMove('Right');
  expect(() => game.computerMove()).toThrow();
  expect(draw).toHaveBeenCalledTimes(2);
  expect(game.getState()).toBe(final);
});

test('configuration changes reset play and clear explanations', () => {
  const game = createGame(2, 'Hard');
  for (const mode of ['Easy', 'Medium'] as const) {
    expect(game.computerMove().explanation).not.toBeNull();
    expect(game.changeDifficulty(mode)).toEqual(createGame(2, mode).getState());
    expect(game.changeDifficulty('Hard')).toEqual(createGame(2, 'Hard').getState());
  }
  game.computerMove();
  expect(game.changeLevel(200)).toEqual(createGame(200, 'Hard').getState());
});

test('caller data, frozen snapshots and other sessions remain isolated', () => {
  const chests = [...example.chests];
  const config = { ...example, chests };
  const first = createCustomGame(config, 'Hard');
  const other = createCustomGame(config, 'Easy');
  chests.length = 0;
  config.levelNumber = 8;
  const old = first.computerMove();
  const before = JSON.stringify(old);
  for (const item of [old, old.chests, old.remaining, old.history, old.history[0],
    old.explanation!, old.explanation!.remaining]) {
    expect(Object.isFrozen(item)).toBe(true);
    expect(Reflect.set(item, Object.keys(item)[0], 999)).toBe(false);
  }
  first.playerMove('Left');
  first.computerMove();
  expect(JSON.stringify(old)).toBe(before);
  expect(other.getState()).toMatchObject({ ...example, history: [], explanation: null });
  expect(first.changeDifficulty('Easy')).toEqual(other.getState());
});

test('rejects invalid levels, modes and unsafe custom data', () => {
  expect(() => createGame(1.5, 'Easy')).toThrow(RangeError);
  expect(() => createGame(1, 'Unknown' as Difficulty)).toThrow(RangeError);
  for (const chests of [[], [0], [-1], [1.5], [NaN], [Number.MAX_SAFE_INTEGER, 1], Array(101).fill(1)]) {
    expect(() => createCustomGame({ ...example, chests }, 'Easy')).toThrow(RangeError);
  }
  expect(() => createCustomGame({ ...example, levelNumber: 0 }, 'Easy')).toThrow(RangeError);
  expect(() => createCustomGame({ ...example, startingPlayer: 'Other' } as unknown as Level, 'Easy'))
    .toThrow(RangeError);
});
