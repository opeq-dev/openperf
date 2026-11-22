import { buildRollupSource, dependencyHourly } from "../../../platform/clickhouse";
import { SECTION_ROWS } from "../../constants";
import type { PeriodScope } from "../../types";
import { buildDependencyScopes } from "./build-dependency-scopes";
import {
  dependencyAggregates,
  dependencyColumns,
  statusRateColumns,
  statusRates,
  timeSpentShare,
} from "./constants";
import type { DomainDetail } from "./domain-detail-schema";
import { readDependencyOverview } from "./read-dependency-overview";
import { toDomainEndpoint } from "./to-domain-endpoint";
import { toStatusRates } from "./to-status-rates";
import type { DomainDetailFilter } from "./types";

interface ReadDomainDetailParams extends PeriodScope {
  bucketSeconds: number;
  previous: PeriodScope;
  projectIds: string[];
  query: DomainDetailFilter;
}

export const readDomainDetail = async (
  params: ReadDomainDetailParams,
): Promise<DomainDetail | null> => {
  const scopes = buildDependencyScopes({
    projectIds: params.projectIds,
    category: "http",
    environment: params.query.environment,
    predicates: [
      { sql: "server_address = {address:String}", parameters: { address: params.query.address } },
    ],
  });
  const endpoints = buildRollupSource({
    rollup: dependencyHourly,
    where: scopes.where,
    columns: ["description", ...dependencyColumns],
  });

  const [overview, endpointRows] = await Promise.all([
    readDependencyOverview({
      read: params.read,
      scopes,
      columns: statusRates,
      extraColumns: statusRateColumns,
      toExtras: toStatusRates,
      from: params.from,
      to: params.to,
      previous: params.previous,
      windowMinutes: params.windowMinutes,
      bucketSeconds: params.bucketSeconds,
    }),
    params.read(
      `SELECT description, ${dependencyAggregates}, ${timeSpentShare}
       FROM (${endpoints.sql})
       GROUP BY description
       ORDER BY time_spent_ms DESC
       LIMIT ${SECTION_ROWS}`,
      endpoints.parameters,
    ),
  ]);

  if (!overview) {
    return null;
  }

  return {
    summary: { serverAddress: params.query.address, ...overview.extras, ...overview.summary },
    endpoints: endpointRows.map((row) => toDomainEndpoint(row, params.windowMinutes)),
    series: overview.series,
    metrics: overview.metrics,
    callers: overview.callers,
    samples: overview.samples,
  };
};
