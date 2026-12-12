import type { Level } from '../types/level';

const LEVEL_COUNT = 200;
const UINT32_RANGE = 2 ** 32;

// SplitMix32 uses explicit 32-bit operations for reproducible output.
function createBoundedRandom(seed: number) {
  let state = seed;

  function nextUint32(): number {
    state = (state + 0x9e3779b9) >>> 0;
    let value = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
    value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
    return (value ^ (value >>> 15)) >>> 0;
  }

  return (bound: number): number => {
    // Reject the incomplete final group so every remainder is equally likely.
    const limit = UINT32_RANGE - (UINT32_RANGE % bound);
    let value = nextUint32();
    while (value >= limit) {
      value = nextUint32();
    }
    return value % bound;
  };
}

export function getLevel(levelNumber: number): Level {
  if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > LEVEL_COUNT) {
    throw new RangeError(`Level number must be an integer from 1 to ${LEVEL_COUNT}.`);
  }

  const randomBelow = createBoundedRandom(levelNumber);
  const startingPlayer = randomBelow(2) === 0 ? 'Player' : 'Computer';
  const count = Math.min(100, 4 + 2 * Math.floor((levelNumber - 1) / 2));
  const pool = Array.from({ length: 2 * count }, (_, index) => index + 1);

  // Partial Fisher-Yates places one distinct value per step into the prefix.
  for (let i = 0; i < count; i++) {
    const j = i + randomBelow(pool.length - i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return Object.freeze({
    levelNumber,
    startingPlayer,
    chests: Object.freeze(pool.slice(0, count)),
  });
}

export function getAllLevels(): readonly Level[] {
  return Object.freeze(Array.from({ length: LEVEL_COUNT }, (_, i) => getLevel(i + 1)));
}
