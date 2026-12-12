// Exhaust every game after fixing the first move. Scores stay in the same
// participants' perspective throughout the tree.
export function minimax(values: readonly number[]) {
  if (values.length < 1 || values.length > 10) throw new RangeError('Expected 1 to 10 chests.');

  function play(i: number, j: number, first: number, second: number, firstTurn: boolean): number {
    if (i > j) return first - second;
    if (firstTurn) {
      return Math.max(
        play(i + 1, j, first + values[i], second, false),
        play(i, j - 1, first + values[j], second, false),
      );
    }
    return Math.min(
      play(i + 1, j, first, second + values[i], true),
      play(i, j - 1, first, second + values[j], true),
    );
  }

  const end = values.length - 1;
  const left = play(1, end, values[0], 0, false);
  const right = play(0, end - 1, values[end], 0, false);
  return { left, right, optimal: Math.max(left, right) };
}
