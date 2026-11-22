import type { RelativeUnit } from "./types";

export const DURATION_SCALES = [
  { unit: "minute", size: 60_000, fractionDigits: 1 },
  { unit: "second", size: 1000, fractionDigits: 2 },
  { unit: "millisecond", size: 1, fractionDigits: 0 },
] as const;

export const MIN_VISIBLE_RATIO = 0.001;

export const SECOND = 1000;

export const MINUTE = 60 * SECOND;

export const HOUR = 60 * MINUTE;

export const DAY = 24 * HOUR;

const MONTH = (365.25 / 12) * DAY;

const YEAR = 12 * MONTH;

export const RELATIVE_UNITS: readonly RelativeUnit[] = [
  { size: YEAR, unit: "year" },
  { size: MONTH, unit: "month" },
  { size: DAY, unit: "day" },
  { size: HOUR, unit: "hour" },
  { size: MINUTE, unit: "minute" },
];
