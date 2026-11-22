import type { Fixed64 } from "../../wire";
import { convertNanosToIso } from "./convert-nanos-to-iso";
import { isInTimeWindow } from "./is-in-time-window";
import { readNanos } from "./read-nanos";

export const readIso = (value: Fixed64 | undefined, now: bigint): null | string => {
  const nanos = readNanos(value);
  return nanos === null || !isInTimeWindow(nanos, now) ? null : convertNanosToIso(nanos);
};
