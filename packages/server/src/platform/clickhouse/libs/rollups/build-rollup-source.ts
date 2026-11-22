import { HOUR_SECONDS } from "../../constants";
import type { Predicate } from "../sql/types";
import type { Rollup, RollupWindow } from "./types";

interface BuildRollupSourceParams {
  bucketSeconds?: number | undefined;
  columns: readonly string[];
  rollup: Rollup;
  where: Predicate;
  window?: RollupWindow | undefined;
}

const toBounds = (window: RollupWindow | undefined) => {
  const [from, to] = window ? [`${window.prefix}From`, `${window.prefix}To`] : ["from", "to"];

  return {
    from: `parseDateTime64BestEffort({${from}:String}, 6, 'UTC')`,
    to: `parseDateTime64BestEffort({${to}:String}, 6, 'UTC')`,
    parameters: window ? { [from]: window.from, [to]: window.to } : {},
  };
};

const joinConditions = (conditions: readonly (string | undefined)[]) => {
  return conditions
    .filter(Boolean)
    .map((condition) => `(${condition})`)
    .join(" AND ");
};

export const buildRollupSource = ({
  rollup,
  columns,
  where,
  bucketSeconds,
  window,
}: BuildRollupSourceParams): Predicate => {
  const bounds = toBounds(window);
  const parameters = { ...where.parameters, ...bounds.parameters };
  const dimensions = columns.filter((column) => rollup.columns[column] === column);
  const toBucket = (column: string) => {
    return bucketSeconds === undefined
      ? []
      : [
          `toDateTime64(toStartOfInterval(${column}, INTERVAL ${bucketSeconds} SECOND), 6, 'UTC') AS bucket`,
        ];
  };
  const readSource = (range: string) => {
    const groupBy = [...(bucketSeconds === undefined ? [] : ["bucket"]), ...dimensions];
    const selected = columns.map((column) => {
      return rollup.columns[column] === column ? column : `${rollup.columns[column]} AS ${column}`;
    });

    return `SELECT ${[...toBucket(rollup.time), ...selected].join(", ")}
     FROM ${rollup.source}
     WHERE ${joinConditions([rollup.filter, where.sql, range])}${
       groupBy.length > 0 ? `\n     GROUP BY ${groupBy.join(", ")}` : ""
     }`;
  };

  if (bucketSeconds !== undefined && bucketSeconds < HOUR_SECONDS) {
    return {
      sql: readSource(`${rollup.time} BETWEEN ${bounds.from} AND ${bounds.to}`),
      parameters,
    };
  }

  const firstFullHour = `toStartOfHour(${bounds.from} - toIntervalMicrosecond(1)) + toIntervalHour(1)`;
  const lastPartialHour = `toStartOfHour(${bounds.to})`;

  return {
    sql: `SELECT ${[...toBucket("hour"), ...columns].join(", ")}
     FROM ${rollup.table}
     WHERE ${joinConditions([where.sql, `hour >= ${firstFullHour} AND hour < ${lastPartialHour}`])}
     UNION ALL
     ${readSource(
       `${rollup.time} BETWEEN ${bounds.from} AND ${bounds.to} AND NOT (${rollup.time} >= ${firstFullHour} AND ${rollup.time} < ${lastPartialHour})`,
     )}`,
    parameters,
  };
};
