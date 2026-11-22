import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertRule, createReadStub } from "../../libs/testing";
import { readMetricValue } from "./read-metric-value";

const now = new Date("2026-10-02T12:00:00.000Z");

describe("readMetricValue", () => {
  it("should parse the value clickhouse returns as text", async () => {
    const { clickhouse } = createReadStub([{ total: "40", value: "412.5" }]);
    const rule = buildTestAlertRule({ kind: "p95_latency" });
    await expect(readMetricValue({ clickhouse, rule, now })).resolves.toBe(412.5);
  });

  it("should count zero errors when no row comes back", async () => {
    const { clickhouse } = createReadStub([]);
    await expect(
      readMetricValue({ clickhouse, rule: buildTestAlertRule({ kind: "error_count" }), now }),
    ).resolves.toBe(0);
  });

  it("should report no value for a rate without any transactions", async () => {
    const { clickhouse } = createReadStub([{ total: "0", value: null }]);
    await expect(
      readMetricValue({ clickhouse, rule: buildTestAlertRule({ kind: "failure_rate" }), now }),
    ).resolves.toBeNull();
  });

  it("should read the last five minutes when the rule has no window", async () => {
    const { read, clickhouse } = createReadStub([]);
    await readMetricValue({
      clickhouse,
      rule: buildTestAlertRule({ kind: "error_count", windowMinutes: null }),
      now,
    });
    expect(read).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ from: "2026-10-02T11:55:00.000Z", to: now.toISOString() }),
    );
  });

  it("should skip clickhouse for a rule that is not a metric", async () => {
    const { read, clickhouse } = createReadStub([]);
    await expect(
      readMetricValue({ clickhouse, rule: buildTestAlertRule({ kind: "new_issue" }), now }),
    ).resolves.toBeNull();
    expect(read).not.toHaveBeenCalled();
  });
});
