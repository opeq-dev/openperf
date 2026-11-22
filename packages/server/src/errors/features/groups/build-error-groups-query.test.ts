import { describe, expect, it } from "vite-plus/test";

import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import type { ErrorGroupsFilter } from "../../types";
import { buildErrorGroupsQuery } from "./build-error-groups-query";

const read = () => Promise.resolve([]);

const cache = new ReadCache({
  cache: createCache({ namespace: "test" }),
  clickhouse: { read },
  now: () => new Date("2026-10-12T00:00:00.000Z"),
});

const filter: ErrorGroupsFilter = {
  from: "2026-10-05T00:00:00.000Z",
  to: "2026-10-06T00:00:00.000Z",
  sort: "lastSeen",
  limit: 50,
  offset: 0,
};

const build = (overrides: Partial<ErrorGroupsFilter> = {}, projectIds = ["web", "api"]) =>
  buildErrorGroupsQuery({ cache, projectIds, filter: { ...filter, ...overrides } });

describe("buildErrorGroupsQuery", () => {
  it.each([
    { name: "no project is selected", overrides: {}, projectIds: [] },
    { name: "the release resolves to no version", overrides: { release: [] } },
    { name: "no project has a first seen bound", overrides: { since: new Map() } },
  ])("should match nothing when $name", ({ overrides, projectIds }) => {
    expect(build(overrides, projectIds)).toBeNull();
  });

  it("should bind every placeholder it references", () => {
    const query = build({
      environment: ["production"],
      service: ["checkout"],
      release: [{ projectId: "web", version: "2.3.1" }],
      level: ["error"],
      platform: ["browser"],
      handled: ["handled"],
      status: ["unresolved"],
      message: "TypeError",
      since: new Map([["web", "2026-10-05T00:00:00.000Z"]]),
    });
    const names = [...(query?.sql ?? "").matchAll(/\{(\w+):/gu)].map((match) => match[1] ?? "");
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name) => !(name in (query?.parameters ?? {})))).toEqual([]);
  });

  it("should search the message literally", () => {
    expect(build({ message: "user_id 100%" })?.parameters).toMatchObject({
      search: "%user\\_id 100\\%%",
    });
  });

  it("should skip the handled filter when both handled and unhandled are selected", () => {
    expect(build({ handled: ["handled", "unhandled"] })?.sql).not.toContain("handled IN");
    expect(build({ handled: ["unhandled"] })?.sql).toContain("handled IN");
  });

  it("should bound each project by its own first seen time", () => {
    expect(
      build({
        since: new Map([
          ["web", "2026-10-05T06:00:00.000Z"],
          ["api", "2026-10-05T12:00:00.000Z"],
        ]),
      })?.parameters,
    ).toMatchObject({
      sinceProjects: ["web", "api"],
      sinceTimes: ["2026-10-05T06:00:00.000Z", "2026-10-05T12:00:00.000Z"],
    });
  });
});
