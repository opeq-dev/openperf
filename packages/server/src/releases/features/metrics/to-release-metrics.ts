import {
  readCount,
  readIsoTime,
  readOptionalNumber,
  readText,
  readTextList,
  type Row,
} from "../../../platform/clickhouse";
import type { ReleaseMetrics } from "../../types";
import { pickTime } from "./pick-time";

interface ToReleaseMetricsParams {
  errors: Row | undefined;
  transactions: Row | undefined;
}

const readSeenAt = (row: Row | undefined, column: string) => {
  const text = row ? readText(row[column]) : "";
  return text && !text.startsWith("1970-01-01") ? readIsoTime(text) : null;
};

export const toReleaseMetrics = ({
  errors,
  transactions,
}: ToReleaseMetricsParams): ReleaseMetrics => {
  const durations = readTextList(transactions?.durations);

  return {
    errors: readCount(errors?.errors),
    issues: readCount(errors?.issues),
    affectedUsers: readCount(errors?.users),
    transactions: readCount(transactions?.transactions),
    failed: readCount(transactions?.failed),
    users: readCount(transactions?.users),
    p50Ns: readOptionalNumber(durations[0]),
    p95Ns: readOptionalNumber(durations[1]),
    firstSeenAt: pickTime(
      [readSeenAt(errors, "first_seen"), readSeenAt(transactions, "first_seen")],
      "earliest",
    ),
    lastSeenAt: pickTime(
      [readSeenAt(errors, "last_seen"), readSeenAt(transactions, "last_seen")],
      "latest",
    ),
  };
};
