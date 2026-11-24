import { describe, expect, it } from "bun:test";

import { buildTraceFilters } from "./build-trace-filters";

const window = { from: "2026-10-05T00:00:00.000Z", to: "2026-10-06T00:00:00.000Z" };

describe("buildTraceFilters", () => {
  it("should give every attribute filter its own parameters", () => {
    const { rows } = buildTraceFilters({
      projectIds: ["p1"],
      filter: {
        ...window,
        attributes: [
          { key: "user.tier", value: "pro" },
          { key: "region", value: "eu" },
        ],
      },
    });
    expect(rows.parameters).toMatchObject({
      spanAttributeKey0: "user.tier",
      spanAttributeValue0: "pro",
      spanAttributeKey1: "region",
      spanAttributeValue1: "eu",
    });
  });

  it("should search span names literally", () => {
    expect(
      buildTraceFilters({ projectIds: ["p1"], filter: { ...window, name: "GET /user_profile" } })
        .traces.parameters,
    ).toMatchObject({ search: "%GET /user\\_profile%" });
  });

  it("should match attributes on any span and other span filters on transactions only", () => {
    const filter = { ...window, statusCode: [500] };
    expect(buildTraceFilters({ projectIds: ["p1"], filter }).rows.sql).toContain("is_transaction");
    expect(
      buildTraceFilters({
        projectIds: ["p1"],
        filter: { ...filter, attributes: [{ key: "region", value: "eu" }] },
      }).rows.sql,
    ).not.toContain("is_transaction");
  });

  it("should read only the daily rollup when no span-level filter is set", () => {
    expect(buildTraceFilters({ projectIds: ["p1"], filter: window }).rows.sql).not.toContain(
      "FROM spans",
    );
  });

  it("should narrow to traces whose spans match a status code", () => {
    const { rows } = buildTraceFilters({
      projectIds: ["p1"],
      filter: { ...window, statusCode: [500] },
    });
    expect(rows.sql).toContain("IN (SELECT trace_id FROM spans WHERE");
    expect(rows.parameters).toMatchObject({ statusCodes: [500] });
  });

  it("should compare the minimum duration in whole microseconds", () => {
    expect(
      buildTraceFilters({ projectIds: ["p1"], filter: { ...window, minDurationMs: 1.2345 } }).traces
        .parameters,
    ).toMatchObject({ minDurationUs: 1235 });
  });

  it("should bind the environments and platforms the trace must have touched", () => {
    expect(
      buildTraceFilters({
        projectIds: ["p1"],
        filter: { ...window, environment: ["production"], platform: ["browser"] },
      }).traces.parameters,
    ).toMatchObject({ environment: ["production"], platform: ["browser"] });
  });
});
