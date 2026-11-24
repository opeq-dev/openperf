import { afterEach, describe, expect, it, vi } from "bun:test";

import { TableShape } from "@openperf/server/clickhouse";

import { insertChunked } from "./insert-chunked";
import { createUnreachableClickhouse } from "./testing";

const connection = createUnreachableClickhouse();

const shape = new TableShape({ columnNames: () => Promise.resolve(["id"]) });

const permanentError = await new TableShape({ columnNames: () => Promise.resolve([]) })
  .columnsFor("spans", [{ id: "0" }])
  .catch((error: unknown) => error);

const rows = Array.from({ length: 20_001 }, (_, index) => ({ id: String(index) }));

const insertRows = () => insertChunked({ connection, shape, table: "spans", rows, token: "batch" });

describe("insertChunked", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should insert large batches in chunks with a deduplication token each", async () => {
    const insert = vi.spyOn(connection, "insert").mockResolvedValue();

    expect(await insertRows()).toBe(20_001);
    expect(
      insert.mock.calls.map(([batch]) => [batch.deduplicationToken, batch.values.length]),
    ).toEqual([
      ["batch:spans:0", 20_000],
      ["batch:spans:1", 1],
    ]);
  });

  it("should report how many rows were not written when a chunk fails for good", async () => {
    vi.spyOn(connection, "insert").mockResolvedValueOnce().mockRejectedValueOnce(permanentError);

    await expect(insertRows()).rejects.toThrow("Insert into spans failed; 1 row(s) not written");
  });
});
