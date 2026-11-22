interface BuildGridQueryParams {
  columns: readonly string[];
  joinUseNulls?: boolean | undefined;
  sources: Readonly<Record<string, string>>;
}

export const buildGridQuery = (params: BuildGridQueryParams) =>
  `WITH grid AS (
     SELECT toStartOfInterval(parseDateTime64BestEffort({from:String}, 6, 'UTC'), INTERVAL {bucketSeconds:UInt32} SECOND)
            + toIntervalSecond(number * {bucketSeconds:UInt32}) AS bucket
     FROM numbers(greatest(
       intDiv(toUnixTimestamp64Micro(parseDateTime64BestEffort({to:String}, 6, 'UTC')) - 1, {bucketSeconds:UInt32} * 1000000)
       - intDiv(toUnixTimestamp64Micro(parseDateTime64BestEffort({from:String}, 6, 'UTC')), {bucketSeconds:UInt32} * 1000000)
       + 1,
       1
     ))
   ),
   ${Object.entries(params.sources)
     .map(([name, sql]) => `${name} AS (${sql})`)
     .join(", ")}
   SELECT grid.bucket AS timestamp, ${params.columns.join(", ")}
   FROM grid ${Object.keys(params.sources)
     .map((name) => `LEFT JOIN ${name} USING (bucket)`)
     .join(" ")}
   ORDER BY grid.bucket${params.joinUseNulls ? " SETTINGS join_use_nulls = 1" : ""}`;
