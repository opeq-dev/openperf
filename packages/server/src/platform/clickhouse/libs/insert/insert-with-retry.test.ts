import { ClickHouseError } from "@clickhouse/client";
import { describe, expect, it, vi } from "vite-plus/test";

import { type InsertBatch, insertWithRetry } from "./insert-with-retry";

const batch: InsertBatch = {
  table: "logs",
  columns: ["id"],
  rows: [{ id: "1" }],
};

const policy = { attempts: 3, baseDelayMs: 1 };

const connectionFailing = (failures: number, error: Error = new Error("connection reset")) => {
  let calls = 0;
  const insert = vi.fn<() => Promise<void>>(() => {
    calls += 1;
    return calls <= failures ? Promise.reject(error) : Promise.resolve();
  });
  return { connection: { insert }, insert };
};

describe("insertWithRetry", () => {
  it("should land the batch after a transient failure", async () => {
    const { connection, insert } = connectionFailing(1);
    await insertWithRetry({ connection, batch, policy });
    expect(insert).toHaveBeenCalledTimes(2);
  });

  it("should throw the last error after the allowed attempts", async () => {
    const { connection, insert } = connectionFailing(Number.MAX_SAFE_INTEGER);
    await expect(insertWithRetry({ connection, batch, policy })).rejects.toThrow(
      "connection reset",
    );
    expect(insert).toHaveBeenCalledTimes(policy.attempts);
  });

  it("should give up at once when ClickHouse rejects the rows", async () => {
    const rejection = new ClickHouseError({
      message: "Cannot parse input",
      code: "27",
      type: "CANNOT_PARSE_INPUT_ASSERTION_FAILED",
    });
    const { connection, insert } = connectionFailing(Number.MAX_SAFE_INTEGER, rejection);
    await expect(insertWithRetry({ connection, batch, policy })).rejects.toBe(rejection);
    expect(insert).toHaveBeenCalledOnce();
  });
});
