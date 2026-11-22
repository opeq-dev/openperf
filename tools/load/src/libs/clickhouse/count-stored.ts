import { z } from "zod";

import { ITEM_ATTRIBUTE, RUN_ATTRIBUTE } from "../../constants";
import type { ClickhouseTarget } from "../../types";

const QUERY = `
  SELECT 'spans' AS signal, count() AS stored, uniqExact(span_id) AS distinct_items
  FROM spans
  WHERE resource_attributes[{run_attribute:String}] = {run:String}
  UNION ALL
  SELECT 'logs' AS signal, count() AS stored, uniqExact(attributes[{item_attribute:String}]) AS distinct_items
  FROM logs
  WHERE resource_attributes[{run_attribute:String}] = {run:String}
  UNION ALL
  SELECT 'errors' AS signal, count() AS stored, uniqExact(attributes[{item_attribute:String}]) AS distinct_items
  FROM error_events
  WHERE resource_attributes[{run_attribute:String}] = {run:String}
  FORMAT JSON
`;

const countSchema = z.object({ stored: z.coerce.number(), distinct_items: z.coerce.number() });

const resultSchema = z.object({
  data: z.array(countSchema.extend({ signal: z.enum(["spans", "logs", "errors"]) })),
});

interface CountStoredParams {
  clickhouse: ClickhouseTarget;
  runId: string;
}

export const countStored = async ({ clickhouse, runId }: CountStoredParams) => {
  const url = new URL(clickhouse.url);

  url.search = new URLSearchParams({
    database: clickhouse.database,
    param_run: runId,
    param_run_attribute: RUN_ATTRIBUTE,
    param_item_attribute: ITEM_ATTRIBUTE,
  }).toString();

  const response = await fetch(url, {
    method: "POST",
    headers: { "X-ClickHouse-User": clickhouse.user, "X-ClickHouse-Key": clickhouse.password },
    body: QUERY,
  });

  if (!response.ok) {
    throw new Error(`ClickHouse answered ${response.status}: ${await response.text()}`);
  }

  const counts = new Map(
    resultSchema
      .parse(await response.json())
      .data.map((row) => [row.signal, { stored: row.stored, distinct: row.distinct_items }]),
  );

  return {
    spans: counts.get("spans") ?? { stored: 0, distinct: 0 },
    logs: counts.get("logs") ?? { stored: 0, distinct: 0 },
    errors: counts.get("errors") ?? { stored: 0, distinct: 0 },
  };
};
