import type { EndpointResult } from "../../types";

const DURATION_PREFIX = "load_api_duration_";

const FAILED_PREFIX = "load_api_failed_";

type Metrics = Record<string, { values: Record<string, number> }>;

export const readEndpointResults = (metrics: Metrics): EndpointResult[] =>
  Object.entries(metrics)
    .filter(([metric]) => metric.startsWith(DURATION_PREFIX))
    .map(([metric, { values }]) => {
      const name = metric.slice(DURATION_PREFIX.length);

      return {
        name: name.replaceAll("_", " "),
        requests: values.count ?? 0,
        failed: metrics[`${FAILED_PREFIX}${name}`]?.values.count ?? 0,
        latencyMs: { p50: values.med ?? 0, p95: values["p(95)"] ?? 0, p99: values["p(99)"] ?? 0 },
      };
    })
    .toSorted((left, right) => left.name.localeCompare(right.name));
