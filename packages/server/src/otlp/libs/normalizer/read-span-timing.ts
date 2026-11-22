import type { ISpan } from "../../wire";
import { convertNanosToIso } from "./convert-nanos-to-iso";
import { isInTimeWindow } from "./is-in-time-window";
import { readNanos } from "./read-nanos";

export const readSpanTiming = (
  span: Pick<ISpan, "endTimeUnixNano" | "startTimeUnixNano">,
  now: bigint,
) => {
  const startNanos = readNanos(span.startTimeUnixNano);
  const start = startNanos ?? now;
  const end = readNanos(span.endTimeUnixNano) ?? start;

  if (!isInTimeWindow(start, now) || !isInTimeWindow(end, now)) {
    return null;
  }

  return {
    startTime: convertNanosToIso(start),
    endTime: convertNanosToIso(end),
    durationNs: startNanos !== null && end > start ? Number(end - start) : 0,
  };
};
