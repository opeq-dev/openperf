export const toUnixNanos = (ms: number): string => String(BigInt(Math.round(ms * 1000)) * 1000n);
