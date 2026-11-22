import type { ILogRecord } from "../../wire";
import { convertNanosToIso } from "./convert-nanos-to-iso";
import { isInTimeWindow } from "./is-in-time-window";
import { readIso } from "./read-iso";
import { readNanos } from "./read-nanos";

export const readLogTiming = (
  record: Pick<ILogRecord, "observedTimeUnixNano" | "timeUnixNano">,
  now: bigint,
) => {
  const time = readNanos(record.timeUnixNano) ?? readNanos(record.observedTimeUnixNano) ?? now;

  if (!isInTimeWindow(time, now)) {
    return null;
  }

  const timestamp = convertNanosToIso(time);

  return { timestamp, observedAt: readIso(record.observedTimeUnixNano, now) ?? timestamp };
};
