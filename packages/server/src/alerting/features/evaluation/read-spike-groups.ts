import { mapify } from "radashi";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import type { AlertRule } from "../../../platform/postgres";
import { buildWindowParameters } from "./build-window-parameters";
import { environmentFilter, SPIKE_GROUP_LIMIT, windowEnd, windowStart } from "./constants";

interface ReadSpikeGroupsParams {
  clickhouse: Pick<ClickhouseConnection, "read">;
  firing: string[];
  ignored: string[];
  now: Date;
  rule: AlertRule;
}

interface SpikeRow extends Record<string, unknown> {
  events: number | string;
  fingerprint: string;
}

export const readSpikeGroups = async (params: ReadSpikeGroupsParams) => {
  const rows = await params.clickhouse.read<SpikeRow>(
    `SELECT fingerprint, sum(cnt) AS events
      FROM error_events_spike
      WHERE project_id = {projectId:String}
        AND minute >= toStartOfMinute(${windowStart}) AND minute < toStartOfMinute(${windowEnd})
        AND ${environmentFilter}
        AND NOT has({ignored:Array(String)}, fingerprint)
      GROUP BY fingerprint
      HAVING events >= {threshold:UInt64}
      ORDER BY has({firing:Array(String)}, fingerprint) DESC, events DESC
      LIMIT ${SPIKE_GROUP_LIMIT + params.firing.length}`,
    {
      ...buildWindowParameters(params),
      threshold: Math.max(1, Math.ceil(params.rule.threshold ?? 1)),
      firing: params.firing,
      ignored: params.ignored,
    },
  );

  return mapify(
    rows,
    (row) => row.fingerprint,
    (row) => Number(row.events),
  );
};
