import { webVitalNames } from "@openperf/shared";
import { objectify } from "radashi";

import { readIsoTime, readOptionalNumber, type Row } from "../../../platform/clickhouse";

export const toVitalBuckets = (rows: readonly Row[]) =>
  rows.map((row) => ({
    timestamp: readIsoTime(row.timestamp),
    ...objectify(
      webVitalNames,
      (name) => name,
      (name) => readOptionalNumber(row[`${name}_p75`]),
    ),
  }));
