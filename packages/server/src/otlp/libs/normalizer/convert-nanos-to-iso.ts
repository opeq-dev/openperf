import { ISO_PREFIX_CACHE_LIMIT } from "./constants";

const fractions = Array.from({ length: 1000 }, (_, value) => String(value).padStart(3, "0"));

const prefixes = new Map<number, string>();

const readPrefix = (seconds: number) => {
  const known = prefixes.get(seconds);

  if (known !== undefined) {
    return known;
  }

  const prefix = new Date(seconds * 1000).toISOString().slice(0, -4);

  if (prefixes.size >= ISO_PREFIX_CACHE_LIMIT) {
    prefixes.clear();
  }

  prefixes.set(seconds, prefix);

  return prefix;
};

export const convertNanosToIso = (nanos: bigint) => {
  const fraction = Number(nanos % 1_000_000_000n);

  return `${readPrefix(Number(nanos / 1_000_000_000n))}${fractions[Math.trunc(fraction / 1_000_000)]}${fractions[Math.trunc(fraction / 1000) % 1000]}Z`;
};
