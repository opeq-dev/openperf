import type { ClickhouseConnection, QueryParameters, Row } from "../../clickhouse-connection";

interface DeleteProjectRowsParams {
  connection: Pick<ClickhouseConnection, "command"> & {
    read: (sql: string, parameters?: QueryParameters) => Promise<Row[]>;
  };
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

  const populated = (
    await Promise.all(
      tables.map(async (name) => {
        const rows = await connection.read(
          `SELECT 1 FROM \`${name}\` WHERE project_id = {projectId:String} LIMIT 1`,
          { projectId },
        );

        return rows.length > 0 ? name : null;
      }),
    )
  ).filter((name): name is string => name !== null);

  await Promise.all(
    populated.map((name) => {
      return connection.command(`DELETE FROM \`${name}\` WHERE project_id = {projectId:String}`, {
        projectId,
      });
    }),
  );

  return populated.length;
};
