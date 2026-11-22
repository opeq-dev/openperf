import { describe, expect, it } from "vite-plus/test";

import { buildErrorStatsSource } from "./build-error-stats-source";

const current = { from: "2026-10-05T10:15:00.000Z", to: "2026-10-06T10:15:00.000Z" };

const baseline = { from: "2026-10-04T10:15:00.000Z", to: "2026-10-05T10:15:00.000Z" };

describe("buildErrorStatsSource", () => {
  it("should bind each window to its own bounds", () => {
    const source = buildErrorStatsSource({ projectIds: ["web"], current, baseline });
    expect(source.parameters).toMatchObject({
      currentFrom: current.from,
      currentTo: current.to,
      baselineFrom: baseline.from,
      baselineTo: baseline.to,
    });
  });

  it("should read no baseline when no baseline window is given", () => {
    const source = buildErrorStatsSource({ projectIds: ["web"], current });
    expect(source.sql.match(/AS in_current/gu)).toHaveLength(1);
    expect(source.sql).not.toContain("{baselineFrom:");
  });

  it("should keep each release version apart when grouping by release", () => {
    expect(buildErrorStatsSource({ projectIds: ["web"], current, byRelease: true }).sql).toContain(
      "GROUP BY project_id, fingerprint, version\n",
    );
  });

  it.each([
    {
      name: "only groups with events in the current window",
      keepBaselineOnly: false,
      having: /HAVING total > 0$/u,
    },
    {
      name: "groups seen only in the baseline when asked to",
      keepBaselineOnly: true,
      having: /HAVING total > 0 OR baseline_total > 0$/u,
    },
  ])("should keep $name", ({ keepBaselineOnly, having }) => {
    expect(buildErrorStatsSource({ projectIds: ["web"], current, keepBaselineOnly }).sql).toMatch(
      having,
    );
  });
});
