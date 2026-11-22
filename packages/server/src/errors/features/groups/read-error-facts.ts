import {
  ATTR_DEVICE_MODEL_NAME,
  ATTR_OS_NAME,
  ATTR_SERVICE_VERSION,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import {
  buildProjectFilter,
  buildTimeBetween,
  readCount,
  readIsoTime,
  readText,
  readTextList,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import { ERROR_SUMMARY_COLUMNS, SAMPLE_EVENT_LIMIT, SAMPLE_WINDOW_MS } from "../../constants";
import type { ErrorGroupFacts } from "../../types";
import { toErrorOccurrenceSummary } from "../events";

interface ReadErrorFactsParams {
  context: TelemetryContext;
  fingerprint: string;
  projectId: string;
}

const findSampleSignature = async ({ context, projectId, fingerprint }: ReadErrorFactsParams) => {
  const scope = buildProjectFilter([projectId]);
  const to = new Date();

  const rows = await context.cache.read({
    sql: `SELECT argMax(id, timestamp) AS sample_id,
       toUnixTimestamp64Micro(max(timestamp)) AS sample_us,
       count() AS hits
     FROM (
       SELECT id, timestamp, environment, service_name, transaction,
         resource_attributes[{releaseKey:String}] AS release,
         attributes[{browserKey:String}] AS browser,
         attributes[{osKey:String}] AS os,
         attributes[{deviceKey:String}] AS device
       FROM error_events
       WHERE ${scope.sql} AND fingerprint = {fingerprint:String}
         AND ${buildTimeBetween("timestamp").sql}
       ORDER BY timestamp DESC
       LIMIT {limit:UInt32}
     )
     GROUP BY environment, service_name, transaction, release, browser, os, device
     ORDER BY hits DESC, sample_us DESC
     LIMIT 1`,
    parameters: {
      ...scope.parameters,
      fingerprint,
      releaseKey: ATTR_SERVICE_VERSION,
      browserKey: OPENPERF_ATTR.browserName,
      osKey: ATTR_OS_NAME,
      deviceKey: ATTR_DEVICE_MODEL_NAME,
      limit: SAMPLE_EVENT_LIMIT,
    },
    projectIds: [projectId],
    window: context.cache.resolveWindow({
      from: new Date(to.getTime() - SAMPLE_WINDOW_MS).toISOString(),
      to: to.toISOString(),
      mode: "list",
    }),
  });

  return rows[0];
};

export const readErrorFacts = async ({
  context,
  projectId,
  fingerprint,
}: ReadErrorFactsParams): Promise<ErrorGroupFacts> => {
  const scope = buildProjectFilter([projectId]);
  const group = `${scope.sql} AND fingerprint = {fingerprint:String}`;

  const [summaryRows, signature] = await Promise.all([
    context.clickhouse.read(
      `SELECT
       sum(cnt) AS total,
       groupUniqArray(service_name) AS services,
       groupUniqArray(environment) AS environments,
       uniqCombinedMerge(12)(users_state) AS users,
       max(last_seen) AS latest_at
     FROM error_group_stats_hourly
     WHERE ${group}`,
      { ...scope.parameters, fingerprint },
    ),
    findSampleSignature({ context, projectId, fingerprint }),
  ]);

  const summary = summaryRows[0];

  if (!summary || readCount(summary.total) === 0) {
    return { count: 0, services: [], environments: [], users: 0, lastSeenAt: null, sample: null };
  }

  const sampleRows = await context.clickhouse.read(
    signature
      ? `SELECT ${ERROR_SUMMARY_COLUMNS} FROM error_events
         WHERE ${group}
           AND timestamp = fromUnixTimestamp64Micro({sampleUs:Int64})
           AND id = {sampleId:String}
         LIMIT 1`
      : `SELECT ${ERROR_SUMMARY_COLUMNS} FROM error_events
         WHERE ${group}
         ORDER BY timestamp DESC, id DESC
         LIMIT 1`,
    {
      ...scope.parameters,
      fingerprint,
      ...(signature
        ? { sampleUs: readText(signature.sample_us), sampleId: readText(signature.sample_id) }
        : {}),
    },
  );

  const sample = sampleRows[0];

  return {
    count: readCount(summary.total),
    services: readTextList(summary.services),
    environments: readTextList(summary.environments).toSorted(),
    users: readCount(summary.users),
    lastSeenAt: readIsoTime(summary.latest_at),
    sample: sample ? toErrorOccurrenceSummary(sample) : null,
  };
};
