import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestClickhouse } from "../../../../testing";
import { buildContainsPattern } from "./build-contains-pattern";

const clickhouse = createTestClickhouse();

afterAll(() => clickhouse.close());

const readMatches = async (search: string) => {
  const rows = await clickhouse.read<{ value: string }>(
    "SELECT value FROM (SELECT arrayJoin({values:Array(String)}) AS value) WHERE value ILIKE {pattern:String} ORDER BY value",
    {
      values: ["user_events", "user-events", "userXevents", "100%", "1000", "a\\b", "ab", "Cart"],
      pattern: buildContainsPattern(search),
    },
  );

  return rows.map((row) => row.value);
};

describe("buildContainsPattern", () => {
  it.each([
    { search: "user_events", expected: ["user_events"] },
    { search: "100%", expected: ["100%"] },
    { search: "a\\b", expected: ["a\\b"] },
    { search: "cart", expected: ["Cart"] },
  ])("should match $search literally in ClickHouse", async ({ search, expected }) => {
    expect(await readMatches(search)).toStrictEqual(expected);
  });
});
