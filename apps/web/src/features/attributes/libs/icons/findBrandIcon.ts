import type { BrandIcon, BrandMatcher } from "./types";

export const findBrandIcon = (
  name: string | undefined,
  matchers: BrandMatcher[],
): BrandIcon | null =>
  matchers.find(([pattern]) => pattern.test(name?.toLowerCase() ?? ""))?.[1] ?? null;
