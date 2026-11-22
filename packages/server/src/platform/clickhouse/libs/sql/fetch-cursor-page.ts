import type { Row } from "../../clickhouse-connection";
import type { CursorPage, ReadRows } from "../../types";
import { readText } from "../rows";
import { decodeCursor } from "./decode-cursor";
import { encodeCursor } from "./encode-cursor";
import { joinPredicates } from "./join-predicates";
import type { Cursor, Predicate } from "./types";

const readCursorUs = (value: unknown): bigint => {
  if (typeof value === "string" || typeof value === "number" || typeof value === "bigint") {
    return BigInt(value);
  }

  return 0n;
};

const toCursor = (row: Row): Cursor => ({
  us: readCursorUs(row.cursor_us),
  id: readText(row.id),
});

const buildCursorBefore = ({ us, id }: Cursor): Predicate => ({
  sql: `timestamp < fromUnixTimestamp64Micro({cursorUs:Int64}) OR (timestamp = fromUnixTimestamp64Micro({cursorUs:Int64}) AND id < {cursorId:String})`,
  parameters: { cursorUs: us.toString(), cursorId: id },
});

interface FetchCursorPageParams<T> {
  columns: string;
  cursor: null | string;
  limit: number;
  mapper: (row: Row) => T;
  predicates: readonly (null | Predicate)[];
  projectIds: readonly string[];
  read: ReadRows;
  table: string;
}

export const fetchCursorPage = async <T>({
  read,
  projectIds,
  predicates,
  cursor,
  table,
  columns,
  limit,
  mapper,
}: FetchCursorPageParams<T>): Promise<CursorPage<T>> => {
  if (projectIds.length === 0) {
    return { data: [], nextCursor: null };
  }

  const filter = joinPredicates(predicates);

  const narrowing = joinPredicates([
    ...predicates,
    cursor ? buildCursorBefore(decodeCursor(cursor)) : null,
  ]);

  const order = "ORDER BY timestamp DESC, id DESC";

  const buildKeysBranch = (index: number) =>
    `SELECT timestamp, id, toUnixTimestamp64Micro(timestamp) AS cursor_us
     FROM ${table}
     WHERE project_id = {project${index}:String}${narrowing.sql ? ` AND ${narrowing.sql}` : ""}
     ${order}
     LIMIT {limit:UInt64}`;

  const branches = projectIds.map((_, index) => buildKeysBranch(index));
  const [single] = branches;

  const keysSql =
    single !== undefined && branches.length === 1
      ? single
      : `SELECT timestamp, id, cursor_us
         FROM (${branches.join(" UNION ALL ")})
         ${order}
         LIMIT {limit:UInt64}`;

  const projectParameters = Object.fromEntries(
    projectIds.map((projectId, index) => [`project${index}`, projectId]),
  );

  const keys = await read(keysSql, {
    ...narrowing.parameters,
    ...projectParameters,
    limit: limit + 1,
  });

  const hasNext = keys.length > limit;
  const page = hasNext ? keys.slice(0, limit) : keys;
  const newest = page[0];
  const oldest = page.at(-1);

  if (!newest || !oldest) {
    return { data: [], nextCursor: null };
  }

  const bounds = { newest: toCursor(newest), oldest: toCursor(oldest) };

  const rows = await read(
    `SELECT ${columns}
     FROM ${table}
     WHERE project_id IN {projectIds:Array(String)}
       AND timestamp BETWEEN fromUnixTimestamp64Micro({oldestUs:Int64})
                         AND fromUnixTimestamp64Micro({newestUs:Int64})
       AND toUnixTimestamp64Micro(timestamp) IN {pageUs:Array(Int64)}
       AND id IN {ids:Array(String)}${filter.sql ? ` AND ${filter.sql}` : ""}
     ${order}`,
    {
      ...filter.parameters,
      projectIds: [...projectIds],
      oldestUs: bounds.oldest.us.toString(),
      newestUs: bounds.newest.us.toString(),
      pageUs: page.map((key) => Number(toCursor(key).us)),
      ids: page.map((key) => readText(key.id)),
    },
  );

  return {
    data: rows.map((row) => mapper(row)),
    nextCursor: hasNext ? encodeCursor(bounds.oldest) : null,
  };
};
