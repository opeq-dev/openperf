import { sum } from "radashi";

import type { readServerBreakdown } from "./read-server-breakdown";

type Breakdown = Awaited<ReturnType<typeof readServerBreakdown>>;

interface ToShareRowsParams {
  current: Breakdown;
  previous: Breakdown;
}

const SHOWN_OPS = 4;

export const toShareRows = ({ current, previous }: ToShareRowsParams) => {
  const total = sum(current, (row) => row.timeSpent);
  const previousTotal = sum(previous, (row) => row.timeSpent);
  const previousTimes = new Map(previous.map((row) => [row.op, row.timeSpent] as const));
  const shown = current.slice(0, SHOWN_OPS);
  const rest = current.slice(SHOWN_OPS);

  return [
    ...shown.map((row) => ({
      op: row.op,
      timeSpent: row.timeSpent,
      before: previousTimes.get(row.op) ?? 0,
    })),
    ...(rest.length > 0
      ? [
          {
            op: null,
            timeSpent: sum(rest, (row) => row.timeSpent),
            before: previousTotal - sum(shown, (row) => previousTimes.get(row.op) ?? 0),
          },
        ]
      : []),
  ].map((row) => ({
    op: row.op,
    timeSpent: row.timeSpent,
    share: total > 0 ? row.timeSpent / total : 0,
    previousShare: previousTotal > 0 ? row.before / previousTotal : null,
  }));
};
