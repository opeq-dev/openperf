import { afterAll, describe, expect, it } from "bun:test";

import { sql } from "drizzle-orm";

import { createTestDatabase } from "../../../../testing";
import { buildContainsPattern } from "./build-contains-pattern";
import { buildTextArray } from "./build-text-array";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const readMatches = async (search: string) => {
  const rows = await database.execute<{ value: string }>(
    sql`SELECT value FROM unnest(${buildTextArray([
      "P_1",
      "Px1",
      "100%",
      "1000",
      "a\\b",
      "ab",
      "Cart",
    ])}) AS value WHERE value ILIKE ${buildContainsPattern(search)} ORDER BY value`,
  );

  return rows.map((row) => row.value);
};

describe("buildContainsPattern", () => {
  it.each([
    { search: "P_1", expected: ["P_1"] },
    { search: "100%", expected: ["100%"] },
    { search: "a\\b", expected: ["a\\b"] },
    { search: "cart", expected: ["Cart"] },
  ])("should match $search literally in PostgreSQL", async ({ search, expected }) => {
    expect(await readMatches(search)).toStrictEqual([...expected]);
  });
});
