import { describe, expect, it } from "bun:test";

import { buildTestAlertRule, createReadStub } from "../../libs/testing";
import { readMetricBreach } from "./read-metric-breach";

const now = new Date("2026-10-02T12:00:00.000Z");
const rule = buildTestAlertRule({ kind: "p95_latency", threshold: 500, windowMinutes: 5 });

describe("readMetricBreach", () => {
  it("should compare the value with the threshold", async () => {
    const { clickhouse } = createReadStub([{ total: "3", value: "812" }]);
    await expect(readMetricBreach({ clickhouse, rule, now })).resolves.toEqual({
      value: 812,
      breached: true,
    });
  });

  it("should count an hour without transactions as not breached", async () => {
    const { clickhouse } = createReadStub([{ total: "0", value: null }]);
    await expect(readMetricBreach({ clickhouse, rule, now })).resolves.toEqual({
      value: null,
      breached: false,
    });
  });

  it("should leave the breach unknown during a short gap in transactions", async () => {
    const { read, clickhouse } = createReadStub([{ total: "3", value: "812" }]);
    read.mockResolvedValueOnce([{ total: "0", value: null }]);
    await expect(readMetricBreach({ clickhouse, rule, now })).resolves.toEqual({
      value: null,
      breached: null,
    });
  });

  it("should leave the breach unknown for a rule without a threshold", async () => {
    const { clickhouse } = createReadStub([{ total: "3", value: "812" }]);
    await expect(
      readMetricBreach({ clickhouse, rule: { ...rule, threshold: null }, now }),
    ).resolves.toEqual({ value: 812, breached: null });
  });
});
