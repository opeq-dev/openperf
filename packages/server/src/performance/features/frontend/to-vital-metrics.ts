import { type WebVitalName, webVitalNames } from "@openperf/shared";
import { objectify, shake } from "radashi";

import { readCount, readOptionalNumber, type Row } from "../../../platform/clickhouse";
import type { WebVitalMetric, WebVitals } from "./web-vitals-schema";

const toVitalMetric = (row: Row, name: WebVitalName): undefined | WebVitalMetric => {
  const total = readCount(row[`${name}_count`]);

  if (total === 0) {
    return undefined;
  }

  return {
    count: total,
    p75: readOptionalNumber(row[`${name}_p75`]) ?? 0,
    good: readCount(row[`${name}_good`]) / total,
    needsImprovement: readCount(row[`${name}_fair`]) / total,
    poor: readCount(row[`${name}_poor`]) / total,
  };
};

export const toVitalMetrics = (row: Row): WebVitals =>
  shake(
    objectify(
      webVitalNames,
      (name) => name,
      (name) => toVitalMetric(row, name),
    ),
  );
