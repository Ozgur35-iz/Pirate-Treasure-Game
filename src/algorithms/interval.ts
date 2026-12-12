export function validateInterval(length: number, left: number, right: number): void {
  if (!Number.isInteger(left) || !Number.isInteger(right) ||
      left < 0 || left > right || right >= length) {
    throw new RangeError('Expected integer indices with 0 <= left <= right < chest count.');
  }
}
