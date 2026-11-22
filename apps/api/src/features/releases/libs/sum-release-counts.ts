import type { ReleaseCounts } from "@openperf/server/releases";
import { sum } from "radashi";

export const sumReleaseCounts = (counts: readonly ReleaseCounts[]): ReleaseCounts => ({
  transactions: sum(counts, (item) => item.transactions),
  failed: sum(counts, (item) => item.failed),
  errors: sum(counts, (item) => item.errors),
  newIssues: sum(counts, (item) => item.newIssues),
});
