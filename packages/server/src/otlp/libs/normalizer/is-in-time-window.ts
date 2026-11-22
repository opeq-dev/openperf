import { TIMESTAMP_MAX_AGE_NANOS, TIMESTAMP_MAX_AHEAD_NANOS } from "./constants";

export const isInTimeWindow = (nanos: bigint, now: bigint) =>
  nanos >= now - TIMESTAMP_MAX_AGE_NANOS && nanos <= now + TIMESTAMP_MAX_AHEAD_NANOS;
