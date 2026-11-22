import type { ReadRows } from "../../types";
import { readIsoTime } from "../rows";
import type { Predicate } from "../sql/types";

interface ReadSampleHoursParams {
  limit: number;
  order: string;
  read: ReadRows;
  source: Predicate;
}

export const readSampleHours = async ({ read, source, order, limit }: ReadSampleHoursParams) => {
  const rows = await read(
    `SELECT bucket, ${order} AS rank
     FROM (${source.sql})
     GROUP BY bucket
     HAVING rank > 0
     ORDER BY rank DESC
     LIMIT ${limit}`,
    source.parameters,
  );

  return rows.map((row) => readIsoTime(row.bucket));
};
