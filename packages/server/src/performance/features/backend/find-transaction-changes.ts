import { FAILURE_ALERT } from "../../libs/metric";
import type { TransactionListItem } from "../transaction";
import type { ChangedTransaction } from "./backend-overview-schema";
import { RANKING_LIMIT } from "./constants";

type Change = ChangedTransaction["change"];

interface FindTransactionChangesParams {
  current: TransactionListItem[];
  previous: TransactionListItem[];
}

const MIN_CALLS = 20;

const LATENCY_RATIO = 1.25;

const LATENCY_MIN_MS = 20;

const FAILURE_RISE = 0.01;

const kindOrder: Record<Change["kind"], number> = { failing: 0, slower: 1, faster: 2 };

const toKey = (row: TransactionListItem) => `${row.projectId}:${row.op}:${row.transaction}`;

const toChange = (now: TransactionListItem, before: TransactionListItem): Change | null => {
  if (now.failureRate > FAILURE_ALERT && now.failureRate - before.failureRate >= FAILURE_RISE) {
    return { kind: "failing", unit: "percent", before: before.failureRate, after: now.failureRate };
  }

  if (Math.abs(now.p95 - before.p95) < LATENCY_MIN_MS) {
    return null;
  }

  if (now.p95 >= before.p95 * LATENCY_RATIO) {
    return { kind: "slower", unit: "duration", before: before.p95, after: now.p95 };
  }

  return before.p95 >= now.p95 * LATENCY_RATIO
    ? { kind: "faster", unit: "duration", before: before.p95, after: now.p95 }
    : null;
};

export const findTransactionChanges = (
  params: FindTransactionChangesParams,
): ChangedTransaction[] => {
  const previous = new Map(params.previous.map((row) => [toKey(row), row]));

  return params.current
    .flatMap((row) => {
      const before = previous.get(toKey(row));
      const change =
        before && row.count >= MIN_CALLS && before.count >= MIN_CALLS
          ? toChange(row, before)
          : null;

      return change ? [{ ...row, change }] : [];
    })
    .toSorted(
      (left, right) =>
        kindOrder[left.change.kind] - kindOrder[right.change.kind] ||
        Math.abs(right.change.after - right.change.before) * right.count -
          Math.abs(left.change.after - left.change.before) * left.count,
    )
    .slice(0, RANKING_LIMIT);
};
