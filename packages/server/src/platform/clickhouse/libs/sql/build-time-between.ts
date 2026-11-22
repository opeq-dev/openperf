import type { Predicate } from "./types";

export const buildTimeBetween = (column: string): Predicate => ({
  sql: `${column} BETWEEN parseDateTime64BestEffort({from:String}, 6, 'UTC') AND parseDateTime64BestEffort({to:String}, 6, 'UTC')`,
  parameters: {},
});
