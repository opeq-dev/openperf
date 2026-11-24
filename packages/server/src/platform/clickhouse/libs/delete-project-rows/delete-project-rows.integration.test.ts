import { afterAll, describe, expect, it } from "bun:test";

import { createTestClickhouse } from "../../../../testing";
import { deleteProjectRows } from "./delete-project-rows";

const connection = createTestClickhouse();

afterAll(async () => {
  await connection.close();
});

const insertLog = (projectId: string) =>
  connection.insert({
    table: "logs",
    columns: ["project_id", "id", "timestamp", "observed_at", "severity", "body", "environment"],
    values: [
      {
        project_id: projectId,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        observed_at: new Date().toISOString(),
        severity: "info",
        body: "hello",
        environment: "production",
      },
    ],
  });

const countLogs = async (projectId: string) => {
  const [row] = await connection.read<{ total: string }>(
    "SELECT count() AS total FROM logs WHERE project_id = {projectId:String}",
    { projectId },
  );

  return Number(row?.total ?? 0);
};

describe("deleteProjectRows", () => {
  it("should delete the rows of the project from its raw and rollup tables only", async () => {
    const [deleted, kept] = [crypto.randomUUID(), crypto.randomUUID()];
    await Promise.all([insertLog(deleted), insertLog(kept)]);

    const tables = await deleteProjectRows({ connection, projectId: deleted });

    expect(tables).toBeGreaterThan(1);
    while ((await countLogs(deleted)) > 0) {
      await Bun.sleep(50);
    }
    expect(await countLogs(deleted)).toBe(0);
    expect(await countLogs(kept)).toBe(1);
  }, 20_000);
});
