import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from "bun:test";

import { ClickhouseConnection } from "@openperf/server/clickhouse";

import { QUOTA_RETRY_ATTEMPTS, QUOTA_RETRY_MS } from "./constants";
import { QuotaAwareClickhouseConnection } from "./quota-aware-clickhouse-connection";

const connection = new QuotaAwareClickhouseConnection({
  url: "http://127.0.0.1:1",
  database: "seeder",
  username: "default",
  password: "",
  limits: {
    externalGroupByBytes: 1,
    externalSortBytes: 1,
    maxExecutionTime: 1,
    maxMemoryUsage: 1,
  },
});
const quotaError = new Error("Code: 201. DB::Exception: Quota for user exceeded. (QUOTA_EXCEEDED)");

let sleep: Mock<typeof Bun.sleep>;

describe("QuotaAwareClickhouseConnection", () => {
  beforeEach(() => {
    sleep = vi.spyOn(Bun, "sleep").mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { where: "message", error: quotaError },
    { where: "cause", error: new Error("Query failed", { cause: quotaError }) },
  ])(
    "should wait and read again when the error $where reports an exceeded quota",
    async ({ error }) => {
      const read = vi
        .spyOn(ClickhouseConnection.prototype, "read")
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce([{ count: 1 }]);

      expect(await connection.read("SELECT count() AS count FROM spans")).toEqual([{ count: 1 }]);
      expect(read).toHaveBeenCalledTimes(2);
      expect(sleep).toHaveBeenCalledWith(QUOTA_RETRY_MS);
    },
  );

  it("should fail at once on an error that is not about the quota", async () => {
    const error = new Error("Code: 60. DB::Exception: Table default.spanz does not exist");
    const read = vi.spyOn(ClickhouseConnection.prototype, "read").mockRejectedValue(error);

    await expect(connection.read("SELECT 1 FROM spanz")).rejects.toBe(error);
    expect(read).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it("should give up after the last attempt while the quota stays exceeded", async () => {
    const read = vi.spyOn(ClickhouseConnection.prototype, "read").mockRejectedValue(quotaError);

    await expect(connection.read("SELECT 1")).rejects.toBe(quotaError);
    expect(read).toHaveBeenCalledTimes(QUOTA_RETRY_ATTEMPTS);
  });

  it("should retry commands, inserts and column lookups after an exceeded quota", async () => {
    const spies = [
      vi
        .spyOn(ClickhouseConnection.prototype, "command")
        .mockRejectedValueOnce(quotaError)
        .mockResolvedValueOnce(undefined),
      vi
        .spyOn(ClickhouseConnection.prototype, "insert")
        .mockRejectedValueOnce(quotaError)
        .mockResolvedValueOnce(undefined),
      vi
        .spyOn(ClickhouseConnection.prototype, "columnNames")
        .mockRejectedValueOnce(quotaError)
        .mockResolvedValueOnce(["id"]),
    ];

    await connection.command("OPTIMIZE TABLE spans");
    await connection.insert({ table: "spans", columns: ["id"], values: [{ id: "1" }] });

    expect(await connection.columnNames("spans")).toEqual(["id"]);
    expect(spies.map((spy) => spy.mock.calls.length)).toEqual([2, 2, 2]);
  });
});
