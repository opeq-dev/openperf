import type { Predicate } from "../sql/types";

interface BuildHourRangesParams {
  column: string;
  hours: readonly string[];
}

export const buildHourRanges = ({ column, hours }: BuildHourRangesParams): Predicate => ({
  sql: hours
    .map((_, index) => {
      const start = `parseDateTime64BestEffort({sampleHour${index}:String}, 6, 'UTC')`;
      return `(${column} >= ${start} AND ${column} < ${start} + toIntervalHour(1))`;
    })
    .join(" OR "),
  parameters: Object.fromEntries(hours.map((hour, index) => [`sampleHour${index}`, hour])),
});
