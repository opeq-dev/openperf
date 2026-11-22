import type { ClickhouseConnection, Row } from "../../clickhouse-connection";

interface DeleteProjectRowsParams {
  connection: Pick<ClickhouseConnection, "command"> & { read: (sql: string) => Promise<Row[]> };
  projectId: string;
}

export const deleteProjectRows = async ({ connection, projectId }: DeleteProjectRowsParams) => {
  const tables = (
    await connection.read(
      `SELECT name FROM system.tables
       WHERE database = currentDatabase()
         AND engine LIKE '%MergeTree'
         AND name IN (
           SELECT table FROM system.columns
           WHERE database = currentDatabase() AND name = 'project_id'
         )
       ORDER BY name`,
    )
  )
    .map((row) => String(row.name))
    .filter((name) => /^\w+$/u.test(name));

  for (const name of tables) {
    await connection.command(`DELETE FROM \`${name}\` WHERE project_id = {projectId:String}`, {
      projectId,
    });
  }

  return tables.length;
};
