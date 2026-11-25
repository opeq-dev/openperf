import { afterAll, describe, expect, it } from "bun:test";

import { buildTestLogRow, createTestClickhouse } from "../../testing";
import { isTransientInsertError } from "./libs/insert";

const clickhouse = createTestClickhouse();

afterAll(() => clickhouse.close());

const encode = (rows: Record<string, unknown>[]) =>
  new TextEncoder().encode(rows.map((row) => `${JSON.stringify(row)}\n`).join(""));

const insert = (
  rows: Record<string, unknown>[],
  deduplicationToken: string = crypto.randomUUID(),
) =>
  clickhouse.insertJsonLines({
    table: "logs",
    body: encode(rows),
    deduplicationToken,
    signal: new AbortController().signal,
  });

const countLogs = async (projectId: string) =>
  (
    await clickhouse.read<{ rows: string }>(
      "SELECT count() AS rows FROM logs WHERE project_id = {projectId:String}",
      { projectId },
    )
  ).map((row) => Number(row.rows));

describe("ClickhouseConnection.insertJsonLines", () => {
  it("should insert a batch once when it is sent again with the same token", async () => {
    const projectId = crypto.randomUUID();
    const token = crypto.randomUUID();
    const rows = [buildTestLogRow({ project_id: projectId, id: "1" })];
    await insert(rows, token);
    await insert(rows, token);
    expect(await countLogs(projectId)).toEqual([1]);
  });

  it.each([
    { name: "a column the table does not have", row: { unknown_column: "x" } },
    { name: "a value of the wrong type", row: { severity_number: "nine" } },
  ])("should reject rows with $name as a permanent failure", async ({ row }) => {
    const projectId = crypto.randomUUID();
    const failure = await insert([buildTestLogRow({ project_id: projectId, ...row })]).catch(
      (error: unknown) => error,
    );
    expect(failure).toBeInstanceOf(Error);
    expect(isTransientInsertError(failure)).toBe(false);
    expect(await countLogs(projectId)).toEqual([0]);
  });
});
