import type { Predicate } from "./types";

export const buildHourBetween = (): Predicate => ({
  sql: "hour >= toStartOfHour(parseDateTime64BestEffort({from:String}, 6, 'UTC')) AND hour < parseDateTime64BestEffort({to:String}, 6, 'UTC')",
  parameters: {},
});
