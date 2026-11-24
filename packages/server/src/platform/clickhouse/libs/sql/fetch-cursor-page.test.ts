import { describe, expect, it } from "bun:test";

import type { QueryParameters, Row } from "../../clickhouse-connection";
import type { ReadRows } from "../../types";
import { decodeCursor } from "./decode-cursor";
import { fetchCursorPage } from "./fetch-cursor-page";

const fakeRead = (answers: Row[][]) => {
  const reads: { parameters: QueryParameters | undefined; sql: string }[] = [];

  const read = (sql: string, parameters?: QueryParameters): Promise<Row[]> => {
    reads.push({ sql, parameters });
    return Promise.resolve(answers[reads.length - 1] ?? []);
  };

  return { read, reads };
};

const key = (us: number, id: string): Row => ({
  timestamp: new Date(us / 1000).toISOString(),
  id,
  cursor_us: String(us),
});

const page = ({
  read,
  projectIds,
  limit = 2,
  cursor = null,
}: {
  cursor?: null | string;
  limit?: number;
  projectIds: string[];
  read: ReadRows;
}) =>
  fetchCursorPage({
    read,
    projectIds,
    predicates: [
      { sql: "severity IN {severity:Array(String)}", parameters: { severity: ["error"] } },
    ],
    cursor,
    table: "logs",
    columns: "id, body",
    limit,
    mapper: (row) => String(row.id),
  });

describe("fetchCursorPage", () => {
  it("should read the keys of every project and then the rows of the page by id", async () => {
    const { read, reads } = fakeRead([
      [key(3_000_000, "c"), key(2_000_000, "b")],
      [{ id: "c" }, { id: "b" }],
    ]);
    const result = await page({ read, projectIds: ["p1", "p2"] });
    expect(result).toEqual({ data: ["c", "b"], nextCursor: null });
    expect(reads).toHaveLength(2);
    const [keys, rows] = reads;
    expect(keys?.parameters).toMatchObject({
      project0: "p1",
      project1: "p2",
      severity: ["error"],
      limit: 3,
    });
    expect(rows?.parameters).toMatchObject({
      projectIds: ["p1", "p2"],
      ids: ["c", "b"],
      pageUs: [3_000_000, 2_000_000],
      oldestUs: "2000000",
      newestUs: "3000000",
    });
  });

  it("should place a key without a microsecond time at the epoch", async () => {
    const { read, reads } = fakeRead([[{ id: "a" }], [{ id: "a" }]]);
    await page({ read, projectIds: ["p1"] });
    expect(reads[1]?.parameters).toMatchObject({ oldestUs: "0", newestUs: "0", pageUs: [0] });
  });

  it("should load the rows of the page with the same filters but without the cursor", async () => {
    const first = fakeRead([
      [key(3_000_000, "c"), key(2_000_000, "b"), key(1_000_000, "a")],
      [{ id: "c" }, { id: "b" }],
    ]);
    const { nextCursor } = await page({ read: first.read, projectIds: ["p1"] });
    const { read, reads } = fakeRead([[key(1_000_000, "a")], [{ id: "a" }]]);
    await page({ read, projectIds: ["p1"], cursor: nextCursor });
    expect(reads[1]?.parameters).toMatchObject({ severity: ["error"], pageUs: [1_000_000] });
    expect(reads[1]?.parameters).not.toHaveProperty("cursorUs");
  });

  it("should not read rows when no key matches", async () => {
    const { read, reads } = fakeRead([[]]);
    await expect(page({ read, projectIds: ["p1"] })).resolves.toEqual({
      data: [],
      nextCursor: null,
    });
    expect(reads).toHaveLength(1);
  });

  it("should cut the extra key off and point the cursor at the last shown row", async () => {
    const { read, reads } = fakeRead([
      [key(3_000_000, "c"), key(2_000_000, "b"), key(1_000_000, "a")],
      [{ id: "c" }, { id: "b" }],
    ]);
    const result = await page({ read, projectIds: ["p1"] });
    expect(result.data).toEqual(["c", "b"]);
    expect(decodeCursor(result.nextCursor ?? "")).toEqual({ us: 2_000_000n, id: "b" });
    expect(reads[1]?.parameters).toMatchObject({ ids: ["c", "b"], oldestUs: "2000000" });
  });

  it("should continue after the cursor row with the same filters", async () => {
    const first = fakeRead([
      [key(3_000_000, "c"), key(2_000_000, "b"), key(1_000_000, "a")],
      [{ id: "c" }, { id: "b" }],
    ]);
    const { nextCursor } = await page({ read: first.read, projectIds: ["p1"] });
    const { read, reads } = fakeRead([[key(1_000_000, "a")], [{ id: "a" }]]);
    await page({ read, projectIds: ["p1"], cursor: nextCursor });
    expect(reads[0]?.parameters).toMatchObject({
      severity: ["error"],
      cursorUs: "2000000",
      cursorId: "b",
    });
  });

  it("should answer empty without reading when no project is in scope", async () => {
    const { read, reads } = fakeRead([]);
    await expect(page({ read, projectIds: [] })).resolves.toEqual({ data: [], nextCursor: null });
    expect(reads).toHaveLength(0);
  });
});
