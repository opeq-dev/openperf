import type { Fixed64 } from "../../wire";

export const readNanos = (value: Fixed64 | undefined): bigint | null => {
  if (typeof value === "bigint") {
    return value > 0n ? value : null;
  }

  const text = value === undefined || value === null ? "" : String(value);
  const nanos = /^\d{1,20}$/u.test(text) ? BigInt(text) : null;
  return nanos === 0n ? null : nanos;
};
