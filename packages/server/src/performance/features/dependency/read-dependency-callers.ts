import { platforms } from "@openperf/shared";

import {
  buildRollupSource,
  dependencyCallersHourly,
  NS_PER_MS,
  type Predicate,
  readCount,
  readOneOf,
  readOptionalNumber,
  type ReadRows,
  readText,
} from "../../../platform/clickhouse";
import { SECTION_ROWS } from "../../constants";
import type { DependencyCaller } from "./dependency-caller-schema";

interface ReadDependencyCallersParams {
  read: ReadRows;
  where: Predicate;
}

export const readDependencyCallers = async ({
  read,
  where,
}: ReadDependencyCallersParams): Promise<DependencyCaller[]> => {
  const source = buildRollupSource({
    rollup: dependencyCallersHourly,
    where,
    columns: [
      "segment_transaction",
      "segment_op",
      "platform",
      "total",
      "duration_sum",
      "segments_state",
    ],
  });

  const rows = await read(
    `SELECT segment_transaction AS caller, segment_op AS caller_op, platform AS caller_platform,
            uniqCombinedMerge(12)(segments_state) AS traces, sum(total) AS calls,
            sum(duration_sum) / ${NS_PER_MS} AS time_spent_ms
     FROM (${source.sql})
     GROUP BY caller, caller_op, caller_platform
     ORDER BY time_spent_ms DESC
     LIMIT ${SECTION_ROWS}`,
    source.parameters,
  );

  return rows.map((row) => {
    const traces = readCount(row.traces);
    const calls = readCount(row.calls);

    return {
      transaction: readText(row.caller),
      op: readText(row.caller_op),
      platform: readOneOf(platforms, row.caller_platform) ?? "unknown",
      traces,
      calls,
      perTransaction: traces === 0 ? 0 : calls / traces,
      timeSpent: readOptionalNumber(row.time_spent_ms) ?? 0,
    };
  });
};
