import { describe, expect, it } from "bun:test";

import { createCache } from "../../../platform/cache";
import { ReadCache, type Row } from "../../../platform/clickhouse";
import type { ErrorGroupsFilter } from "../../types";
import { listErrorGroups } from "./list-error-groups";

const filter: ErrorGroupsFilter = {
  from: "2026-10-05T00:00:00.000Z",
  to: "2026-10-06T00:00:00.000Z",
  sort: "lastSeen",
  limit: 50,
  offset: 0,
};

const row: Row = {
  project_id: "web",
  fingerprint: "a",
  group_id: "group-a",
  status: "unresolved",
  status_changed_at: "2026-10-01T00:00:00.000000Z",
  first_seen: "2026-10-01T00:00:00.000000Z",
  type: "TypeError",
  message: "boom",
  culprit: "",
  level: "error",
  platform: "browser",
  handled: "unhandled",
  total: "12",
  users: "3",
  environments: ["staging", "production"],
  last_seen: "2026-10-05T23:00:00.000000Z",
  matched: "7",
};

const list = async (overrides: Partial<ErrorGroupsFilter>, pages: Row[][]) => {
  const statements: string[] = [];
  const read = (sql: string) => {
    statements.push(sql);
    return Promise.resolve(pages[statements.length - 1] ?? []);
  };

  const result = await listErrorGroups({
    context: {
      cache: new ReadCache({ cache: createCache({ namespace: "test" }), clickhouse: { read } }),
      clickhouse: { read },
    },
    projectIds: ["web"],
    filter: { ...filter, ...overrides },
  });

  return { result, statements };
};

describe("listErrorGroups", () => {
  it("should read a group row and count every matching group", async () => {
    const { result } = await list({}, [[row]]);
    expect(result.total).toBe(7);
    expect(result.data[0]).toMatchObject({
      culprit: null,
      handled: false,
      count: 12,
      environments: ["production", "staging"],
    });
  });

  it("should count the matching groups when the page is past the last one", async () => {
    const { result, statements } = await list({ offset: 100 }, [[], [{ matched: "7" }]]);
    expect(result).toEqual({ data: [], total: 7 });
    expect(statements).toHaveLength(2);
  });

  it("should read nothing when no release can match", async () => {
    const { result, statements } = await list({ release: [] }, [[row]]);
    expect(result).toEqual({ data: [], total: 0 });
    expect(statements).toEqual([]);
  });
});
