import { describe, expect, it, vi } from "bun:test";

import type { BunSqlLike } from "pg-boss";

import { createBossDatabase } from "./create-boss-database";

const createClient = (rows: unknown[]): BunSqlLike => ({
  unsafe: () => Promise.resolve(rows),
  reserve: () => Promise.resolve({ unsafe: () => Promise.resolve(rows), release: () => undefined }),
});

describe("createBossDatabase", () => {
  it.each([
    {
      label: "a filled array literal",
      row: {
        count: "2",
        ids: "{3f1c0a52-6a0b-4a0e-9a4e-2c1c1b7d9e01,8b6f9d3e-1c2a-4f5b-8e7d-6a5b4c3d2e1f}",
      },
      expected: {
        count: "2",
        ids: ["3f1c0a52-6a0b-4a0e-9a4e-2c1c1b7d9e01", "8b6f9d3e-1c2a-4f5b-8e7d-6a5b4c3d2e1f"],
      },
    },
    {
      label: "an empty array literal",
      row: { count: "0", ids: "{}" },
      expected: { count: "0", ids: [] },
    },
    {
      label: "no top-level ids",
      row: { id: "job", data: { ids: "{}" } },
      expected: { id: "job", data: { ids: "{}" } },
    },
  ])("should read settled ids from $label", async ({ row, expected }) => {
    expect(
      (await createBossDatabase(createClient([row])).executeSql("select 1", [1])).rows,
    ).toEqual([expected]);
  });

  it("should roll back a transaction script before its connection returns to the pool", async () => {
    const steps: string[] = [];
    const database = createBossDatabase({
      unsafe: () => Promise.resolve([]),
      reserve: () =>
        Promise.resolve({
          unsafe: (text: string) => {
            steps.push(text);
            return text === "ROLLBACK"
              ? Promise.resolve([])
              : Promise.reject(new Error("deadlock"));
          },
          release: () => steps.push("release"),
        }),
    });
    await expect(database.executeSql("BEGIN; SELECT 1; COMMIT;")).rejects.toThrow("deadlock");
    while (steps.length < 3) {
      await Bun.sleep(1);
    }
    expect(steps).toEqual(["BEGIN; SELECT 1; COMMIT;", "ROLLBACK", "release"]);
  });

  it("should release the connection even when the rollback fails", async () => {
    const release = vi.fn<() => void>();
    const database = createBossDatabase({
      unsafe: () => Promise.resolve([]),
      reserve: () =>
        Promise.resolve({
          unsafe: (text: string) =>
            text === "ROLLBACK" ? Promise.reject(new Error("closed")) : Promise.resolve([]),
          release,
        }),
    });
    await database.executeSql("BEGIN; SELECT 1; COMMIT;");
    while (release.mock.calls.length === 0) {
      await Bun.sleep(1);
    }
    expect(release).toHaveBeenCalledTimes(1);
  });
});
