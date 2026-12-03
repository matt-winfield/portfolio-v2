/** Every line number from `a` to `b`, inclusive, in either order. */
export function rangeBetween(a: number, b: number): number[] {
  const [start, end] = a <= b ? [a, b] : [b, a];
  return Array.from({ length: end - start + 1 }, (_, offset) => start + offset);
}
