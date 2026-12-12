import { getAllLevels, getLevel } from '../src/level-generation';

const levels = getAllLevels();

test('provides exactly 200 levels in numerical order', () => {
  expect(levels).toHaveLength(200);
  levels.forEach((level, index) => expect(level.levelNumber).toBe(index + 1));
});

test.each(levels)('level $levelNumber has the required distinct values', ({ levelNumber, chests }) => {
  const count = Math.min(100, 4 + 2 * Math.floor((levelNumber - 1) / 2));
  expect(chests).toHaveLength(count);
  expect(new Set(chests).size).toBe(count);
  expect(chests.every(value => Number.isInteger(value) && value >= 1 && value <= 2 * count)).toBe(true);
});

test('chest counts increase in pairs and stay capped from level 97', () => {
  for (const number of [1, 2]) expect(getLevel(number).chests).toHaveLength(4);
  for (const number of [3, 4]) expect(getLevel(number).chests).toHaveLength(6);
  for (const number of [95, 96]) expect(getLevel(number).chests).toHaveLength(98);
  for (let number = 97; number <= 200; number++) {
    expect(getLevel(number).chests).toHaveLength(100);
  }
});

test('replays preserve chest order and starter regardless of request order', () => {
  for (const level of [...levels].reverse()) {
    const replay = getLevel(level.levelNumber);
    expect(replay.startingPlayer).toBe(level.startingPlayer);
    expect(replay.chests).toEqual(level.chests);
  }
  expect(getAllLevels()).toEqual(levels);
});

test('both participants start levels', () => {
  expect(new Set(levels.map(level => level.startingPlayer))).toEqual(new Set(['Player', 'Computer']));
});

test('preserves the original level 1 sequence', () => {
  expect(getLevel(1)).toEqual({ levelNumber: 1, startingPlayer: 'Player', chests: [1, 3, 6, 8] });
});

test.each([-1, 0, 201, 1.5, 199.99, NaN, Infinity, -Infinity])('rejects level %p', number => {
  expect(() => getLevel(number)).toThrow(RangeError);
});

test('freezes the collection, each level and its chest order', () => {
  expect(Object.isFrozen(levels)).toBe(true);
  for (const level of levels) {
    expect(Object.isFrozen(level)).toBe(true);
    expect(Object.isFrozen(level.chests)).toBe(true);
  }
  expect(Reflect.set(levels, 0, levels[1])).toBe(false);
  expect(Reflect.set(levels[0], 'startingPlayer', 'Computer')).toBe(false);
  expect(Reflect.set(levels[0].chests, 0, 999)).toBe(false);
  expect(levels[0]).toEqual(getLevel(1));
});
