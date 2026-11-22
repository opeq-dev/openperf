import type { Predicate } from "./types";

export const buildDayBetween = (): Predicate => ({
  sql: "day BETWEEN toDate(parseDateTime64BestEffort({from:String}, 6, 'UTC')) AND toDate(parseDateTime64BestEffort({to:String}, 6, 'UTC'))",
  parameters: {},
});
