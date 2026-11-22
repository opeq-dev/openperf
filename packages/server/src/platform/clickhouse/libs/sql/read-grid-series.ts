import type { QueryParameters, Row } from "../../clickhouse-connection";
import type { TelemetryContext } from "../../types";
import type { EffectiveWindow } from "../read-cache";
import { readIsoTime } from "../rows";
import { buildGridQuery } from "./build-grid-query";
import { getBucketSeconds } from "./get-bucket-seconds";

interface GridQuery {
  columns: readonly string[];
  parameters: QueryParameters;
  sources: Readonly<Record<string, string>>;
}

interface ReadGridSeriesParams<Bucket> {
  buckets: number;
  build: (params: { bucketSeconds: number; window: EffectiveWindow }) => GridQuery;
  context: TelemetryContext;
  from: string;
  minBucketSeconds?: number | undefined;
  projectIds: readonly string[];
  skip?: boolean | undefined;
  tags?: readonly string[] | undefined;
  to: string;
  toBucket: (row: Row) => Bucket;
}

export const readGridSeries = async <Bucket>(params: ReadGridSeriesParams<Bucket>) => {
  const window = params.context.cache.resolveWindow({ from: params.from, to: params.to });
  const bucketSeconds = Math.max(
    params.minBucketSeconds ?? 0,
    getBucketSeconds({ ...window, buckets: params.buckets }),
  );

  if (params.skip) {
    return { bucketSeconds, buckets: [], lastBucketPartial: false };
  }

  const query = params.build({ bucketSeconds, window });

  const rows = await params.context.cache.read({
    sql: buildGridQuery(query),
    parameters: { ...query.parameters, bucketSeconds },
    projectIds: params.projectIds,
    tags: params.tags,
    window,
  });

  const buckets = rows.map((row) =>
    Object.assign({ timestamp: readIsoTime(row.timestamp) }, params.toBucket(row)),
  );
  const last = buckets.at(-1);

  return {
    bucketSeconds,
    buckets,
    lastBucketPartial:
      last !== undefined &&
      Date.parse(last.timestamp) + bucketSeconds * 1000 > Date.parse(window.to),
  };
};
