import {
  countWindowMinutes,
  type EffectiveWindow,
  getBucketSeconds,
  type QueryWindow,
  type ReadCache,
} from "../../../platform/clickhouse";
import type { ComparedScope, ReadScope } from "../../types";
import { createScopeReader } from "./create-scope-reader";

interface BuildComparedScopeParams {
  cache: ReadCache;
  projectIds: string[];
  query: ComparedQuery;
}

interface ComparedQuery extends QueryWindow {
  buckets: number;
  environment?: string[] | undefined;
}

export const buildComparedScope = ({
  cache,
  projectIds,
  query,
}: BuildComparedScopeParams): ComparedScope => {
  const window = cache.resolveWindow({ from: query.from, to: query.to });
  const toScope = (period: EffectiveWindow): ReadScope => ({
    read: createScopeReader({ cache, projectIds, window: period }),
    from: period.from,
    to: period.to,
    projectIds,
    environment: query.environment,
    windowMinutes: countWindowMinutes(period),
    bucketSeconds: getBucketSeconds({ ...period, buckets: query.buckets }),
  });

  return {
    ...toScope(window),
    previous: toScope(
      cache.resolveWindow({
        from: new Date(2 * Date.parse(window.from) - Date.parse(window.to)).toISOString(),
        to: window.from,
      }),
    ),
  };
};
