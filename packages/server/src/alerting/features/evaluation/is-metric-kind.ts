import type { AlertRuleKind } from "../../../platform/postgres";
import { type MetricKind, metricQueries } from "./constants";

export const isMetricKind = (kind: AlertRuleKind): kind is MetricKind =>
  Object.hasOwn(metricQueries, kind);
