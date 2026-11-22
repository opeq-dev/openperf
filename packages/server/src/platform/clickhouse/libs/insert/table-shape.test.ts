import { describe, expect, it, vi } from "vite-plus/test";

import { TableShape } from "./table-shape";
import { TableShapeError } from "./table-shape-error";

const connectionOf = (...versions: string[][]) => {
  const columnNames = vi.fn<(table: string) => Promise<string[]>>(() =>
    Promise.resolve(versions[0] ?? []),
  );
  versions.forEach((columns) => {
    columnNames.mockResolvedValueOnce(columns);
  });
  return { columnNames };
};

describe("TableShape", () => {
  it("should return every live column when rows omit some of them", async () => {
    expect(
      await new TableShape(connectionOf(["id", "type", "message"])).columnsFor("error_events", [
        { id: "1", type: "Error" },
      ]),
    ).toEqual(["id", "type", "message"]);
  });

  it("should throw when any row carries a column the table does not have", async () => {
    await expect(
      new TableShape(connectionOf(["id", "type"])).columnsFor("error_events", [
        { id: "1", type: "Error" },
        { id: "2", type: "Error", extra: true },
      ]),
    ).rejects.toThrow(TableShapeError);
  });

  it("should reprobe the columns when a row carries a key the cached shape lacks", async () => {
    const connection = connectionOf(["id"], ["id", "region"]);
    const shape = new TableShape(connection);
    await shape.columnsFor("logs", [{ id: "1" }]);
    expect(await shape.columnsFor("logs", [{ id: "2", region: "eu" }])).toEqual(["id", "region"]);
    expect(connection.columnNames).toHaveBeenCalledTimes(2);
  });

  it("should cache the columns per table while rows stay within them", async () => {
    const connection = connectionOf(["id", "region"]);
    const shape = new TableShape(connection);
    const first = await shape.columnsFor("logs", [{ id: "1" }]);
    expect(await shape.columnsFor("logs", [{ id: "2", region: "eu" }])).toBe(first);
    expect(connection.columnNames).toHaveBeenCalledTimes(1);
  });
});
