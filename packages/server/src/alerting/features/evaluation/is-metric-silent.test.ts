import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertRule, createReadStub } from "../../libs/testing";
import { isMetricSilent } from "./is-metric-silent";

const now = new Date("2026-10-02T12:00:00.000Z");
const rule = buildTestAlertRule({ kind: "p95_latency", windowMinutes: 5 });

describe("isMetricSilent", () => {
  it("should report silence when the last hour has no transactions", async () => {
    const { read, clickhouse } = createReadStub([{ total: "0", value: null }]);
    await expect(isMetricSilent({ clickhouse, rule, now })).resolves.toBe(true);
    expect(read.mock.calls[0]?.[1]).toMatchObject({
      from: "2026-10-02T11:00:00.000Z",
      to: "2026-10-02T12:00:00.000Z",
    });
  });

  it("should not report silence while the last hour has transactions", async () => {
    const { clickhouse } = createReadStub([{ total: "3", value: "812" }]);
    await expect(isMetricSilent({ clickhouse, rule, now })).resolves.toBe(false);
  });

  it("should skip clickhouse when the empty window already covers the last hour", async () => {
    const { read, clickhouse } = createReadStub([]);
    await expect(
      isMetricSilent({ clickhouse, rule: { ...rule, windowMinutes: 180 }, now }),
    ).resolves.toBe(true);
    expect(read).not.toHaveBeenCalled();
  });
});
