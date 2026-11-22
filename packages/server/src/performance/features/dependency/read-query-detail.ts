import { readText } from "../../../platform/clickhouse";
import type { PeriodScope } from "../../types";
import { buildDependencyScopes } from "./build-dependency-scopes";
import type { QueryDetail } from "./query-detail-schema";
import { readDependencyOverview } from "./read-dependency-overview";
import type { QueryDetailFilter } from "./types";

interface ReadQueryDetailParams extends PeriodScope {
  bucketSeconds: number;
  previous: PeriodScope;
  projectIds: string[];
  query: QueryDetailFilter;
}

export const readQueryDetail = async (
  params: ReadQueryDetailParams,
): Promise<null | QueryDetail> => {
  const overview = await readDependencyOverview({
    read: params.read,
    scopes: buildDependencyScopes({
      projectIds: params.projectIds,
      category: "db",
      environment: params.query.environment,
      predicates: [
        {
          sql: "description = {description:String}",
          parameters: { description: params.query.description },
        },
        { sql: "db_system = {dbSystem:String}", parameters: { dbSystem: params.query.dbSystem } },
      ],
    }),
    columns: "any(server_address) AS server_address",
    extraColumns: ["server_address"],
    toExtras: (row) => ({ serverAddress: readText(row?.server_address) }),
    from: params.from,
    to: params.to,
    previous: params.previous,
    windowMinutes: params.windowMinutes,
    bucketSeconds: params.bucketSeconds,
  });

  if (!overview) {
    return null;
  }

  return {
    description: params.query.description,
    dbSystem: params.query.dbSystem,
    exampleText: overview.exampleText,
    ...overview.extras,
    summary: overview.summary,
    series: overview.series,
    metrics: overview.metrics,
    callers: overview.callers,
    samples: overview.samples,
  };
};
