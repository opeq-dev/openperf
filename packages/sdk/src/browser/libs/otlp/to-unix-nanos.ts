export const toUnixNanos = (timeMs: number): string => {
  return String(BigInt(Math.round(timeMs * 1000)) * 1000n);
};
