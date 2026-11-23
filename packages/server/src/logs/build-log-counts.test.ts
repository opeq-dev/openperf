import { describe, expect, it } from "vite-plus/test";

import { HOUR_SECONDS } from "../platform/clickhouse";
import { buildLogCounts } from "./build-log-counts";
import type { LogFilter } from "./types";

const window = { from: "2026-10-05T00:00:00.000Z", to: "2026-10-06T00:00:00.000Z" };

const build = (bucketSeconds: number, filter: Partial<LogFilter> = {}) =>
  buildLogCounts({ projectIds: ["p1"], filter: { ...window, ...filter }, bucketSeconds });

describe("buildLogCounts", () => {
  it("should count from the hourly rollup when buckets are at least an hour", () => {
    expect(build(HOUR_SECONDS).sql).toContain("FROM logs_hourly");
  });

  it("should count raw logs when buckets are shorter than an hour", () => {
    expect(build(60).sql).toContain("FROM logs WHERE");
  });

  it.each([
    { name: "a search", filter: { message: "timeout" } },
    { name: "a trace", filter: { traceId: "t1" } },
    { name: "a session", filter: { session: { id: "s1", projectIds: ["p1"] } } },
    { name: "an error group", filter: { errorGroup: { projectId: "p1", fingerprint: "f1" } } },
  ])("should count raw logs when filtering by $name", ({ filter }) => {
    expect(build(HOUR_SECONDS, filter).sql).toContain("FROM logs WHERE");
  });

  it("should zero the severities left out of the filter in the hourly rollup", () => {
    const { sql } = build(HOUR_SECONDS, { severity: ["error"] });
    expect(sql).toContain("sum(error) AS error");
    expect(sql).toContain("toUInt64(0) AS info");
    expect(sql).not.toContain("sum(info)");
  });
});
