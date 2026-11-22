import type { ClickhouseConnection } from "../../../platform/clickhouse";
import type { AlertRule } from "../../../platform/postgres";
import { buildWindowParameters } from "./build-window-parameters";
import { metricQueries } from "./constants";
import { isMetricKind } from "./is-metric-kind";

interface MetricRow extends Record<string, unknown> {
  total: number | string;
  value: null | number | string;
}

interface ReadMetricValueParams {
  clickhouse: Pick<ClickhouseConnection, "read">;
  now: Date;
  rule: AlertRule;
}

export const readMetricValue = async (params: ReadMetricValueParams) => {
  if (!isMetricKind(params.rule.kind)) {
    return null;
  }

  const [row] = await params.clickhouse.read<MetricRow>(
    metricQueries[params.rule.kind],
    buildWindowParameters(params),
  );

  if (params.rule.kind === "error_count") {
    return Number(row?.value ?? 0);
  }

  return row && Number(row.total) > 0 && row.value !== null ? Number(row.value) : null;
};
