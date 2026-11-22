import type { ClickhouseConnection } from "../../../platform/clickhouse";
import type { errorGroup } from "../../../platform/postgres";
import { ERROR_GROUPS_TABLE } from "../../constants";
import { toErrorGroupRow } from "./to-error-group-row";

interface WriteErrorGroupsParams {
  connection: Pick<ClickhouseConnection, "insert">;
  groups: readonly (typeof errorGroup.$inferSelect)[];
}

export const writeErrorGroups = async ({ connection, groups }: WriteErrorGroupsParams) => {
  const rows = groups.map((group) => toErrorGroupRow(group));
  const [first] = rows;

  if (!first) {
    return;
  }

  await connection.insert({ table: ERROR_GROUPS_TABLE, columns: Object.keys(first), values: rows });
};
