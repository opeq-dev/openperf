import { unique } from "radashi";

import {
  buildHourRanges,
  buildRollupSource,
  buildTimeBetween,
  dependencyHourly,
  HOUR_SECONDS,
  NS_PER_MS,
  type Predicate,
  readIsoTime,
  readOptionalNumber,
  type ReadRows,
  readSampleHours,
  readText,
  type Row,
} from "../../../platform/clickhouse";
import { SECTION_ROWS } from "../../constants";
import type { DependencySample } from "./dependency-sample-schema";

interface ReadDependencySamplesParams {
  read: ReadRows;
  where: Predicate;
}

interface ReadSamplesParams extends ReadDependencySamplesParams {
  column: "duration_max" | "last_failure";
  limit: number;
}

const FAILED_SAMPLES = 3;

const toSample = (row: Row): DependencySample => ({
  projectId: readText(row.project_id),
  traceId: readText(row.trace_id),
  spanId: readText(row.span_id),
  transaction: readText(row.segment_transaction),
  transactionOp: readText(row.segment_op),
  startTime: readIsoTime(row.start_time),
  durationMs: readOptionalNumber(row.duration_ms) ?? 0,
  failed: readText(row.status) === "error",
});

const readSamples = async ({ read, where, column, limit }: ReadSamplesParams) => {
  const hours = await readSampleHours({
    read,
    source: buildRollupSource({
      rollup: dependencyHourly,
      where,
      columns: [column],
      bucketSeconds: HOUR_SECONDS,
    }),
    order: `max(${column})`,
    limit,
  });

  if (hours.length === 0) {
    return [];
  }

  const ranges = buildHourRanges({ column: "start_time", hours });

  return read(
    `SELECT project_id, trace_id, span_id, segment_transaction, segment_op, start_time,
            duration_ns / ${NS_PER_MS} AS duration_ms, status,
            attributes['db.query.text'] AS example_text
     FROM spans
     WHERE ${where.sql} AND ${buildTimeBetween("start_time").sql} AND (${ranges.sql})
       ${column === "last_failure" ? "AND status = 'error'" : ""}
     ORDER BY ${column === "last_failure" ? "start_time" : "duration_ns"} DESC
     LIMIT ${limit}`,
    { ...where.parameters, ...ranges.parameters },
  );
};

export const readDependencySamples = async ({ read, where }: ReadDependencySamplesParams) => {
  const [slowest, failed] = await Promise.all([
    readSamples({ read, where, column: "duration_max", limit: SECTION_ROWS - FAILED_SAMPLES }),
    readSamples({ read, where, column: "last_failure", limit: FAILED_SAMPLES }),
  ]);
  const rows = [...slowest, ...failed];

  return {
    samples: unique(
      rows.map((row) => toSample(row)),
      (sample) => sample.spanId,
    ),
    exampleText: readText(rows.find((row) => readText(row.example_text) !== "")?.example_text),
  };
};
