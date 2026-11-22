import { availableLocales, defaultLocale } from "./constants";

export const resolveLocale = (candidates: readonly (null | string | undefined)[]) => {
  const match = candidates
    .flatMap((candidate) => (candidate ? [candidate, candidate.split("-")[0]] : []))
    .map((candidate) => candidate?.toLowerCase())
    .find((candidate) => availableLocales.includes(candidate ?? ""));

  return match ?? defaultLocale;
};
