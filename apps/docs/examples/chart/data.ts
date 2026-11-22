export const DATA = Array.from({ length: 24 }, (_, index) => ({
  time: Date.UTC(2026, 0, 1, index),
  a: Math.round(24 + 12 * Math.sin(index / 3)),
  b: Math.round(48 + 12 * Math.sin(index / 4)),
  c: Math.round(96 + 24 * Math.sin(index / 5)),
}));
