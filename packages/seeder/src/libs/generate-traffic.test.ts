import { sanitizeDbQuery } from "@openperf/server/otlp";
import {
  ATTR_DB_COLLECTION_NAME,
  ATTR_DB_OPERATION_NAME,
  ATTR_DB_QUERY_TEXT,
  ATTR_URL_FULL,
} from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import type { SeedPlatform } from "./constants";
import { generateTraffic } from "./generate-traffic";
import { resolveRates } from "./resolve-rates";
import { serverRoutes } from "./server-routes";
import { buildSeedFixture, normalizeSeedFixture } from "./testing";

const trafficFor = ({
  days,
  volume,
  platform = "all",
}: {
  days: number;
  platform?: SeedPlatform;
  volume: number;
}) =>
  generateTraffic({
    ...buildSeedFixture({ seed: 4242, days, platform }),
    rates: resolveRates({ volume }),
    platform,
  });

const spansFor = (params: { days: number; platform?: SeedPlatform; volume: number }) =>
  normalizeSeedFixture({ seed: 4242, ...params }).spans;

describe("generateTraffic", () => {
  it("should produce identical output for identical seeds", () => {
    expect(trafficFor({ days: 1, volume: 0.1 })).toEqual(trafficFor({ days: 1, volume: 0.1 }));
  });

  it("should make only request handlers, queue consumers and page loads into named transactions", () => {
    const spans = spansFor({ days: 1, volume: 0.1 });
    const transactions = spans.filter((item) => item.isTransaction);
    expect(transactions.length).toBeGreaterThan(50);
    expect(new Set(transactions.map((item) => item.op))).toEqual(
      new Set(["http.server", "rpc.server", "queue.process", "pageload"]),
    );
    expect(transactions.every((item) => item.transaction !== "")).toBe(true);
  });

  it("should fill every web vitals bucket around its thresholds", () => {
    const vitals = spansFor({ days: 2, volume: 1 }).filter((item) => item.op === "web.vitals");
    expect(vitals.length).toBeGreaterThan(200);
    const values = vitals
      .map((item) => item.measurements.lcp)
      .filter((value) => value !== undefined);
    expect(values.some((value) => value <= 2500)).toBe(true);
    expect(values.some((value) => value > 2500 && value <= 4000)).toBe(true);
    expect(values.some((value) => value > 4000)).toBe(true);
  });

  it("should reach every dependency category the product groups by", () => {
    const categories = new Set(spansFor({ days: 1, volume: 0.1 }).map((item) => item.category));
    expect([...categories]).toEqual(expect.arrayContaining(["db", "cache", "http"]));
  });

  it("should send already sanitized query text with its operation and collection", () => {
    const queries = spansFor({ days: 1, volume: 0.1 }).filter((item) => item.category === "db");
    expect(queries.length).toBeGreaterThan(50);
    for (const item of queries) {
      const text = item.attributes[ATTR_DB_QUERY_TEXT] ?? "";
      const [operation, collection] = item.name.split(" ");
      expect(text).not.toBe("");
      expect(sanitizeDbQuery({ system: item.dbSystem, text })).toBe(text);
      expect(item.attributes[ATTR_DB_OPERATION_NAME]).toBe(operation);
      expect(item.attributes[ATTR_DB_COLLECTION_NAME]).toBe(collection);
    }
  });

  it("should emit only server spans when the platform is server", () => {
    const traffic = trafficFor({ days: 1, volume: 0.1, platform: "server" });
    expect(traffic.transactions.length).toBeGreaterThan(30);
    expect(traffic.pageViews).toHaveLength(0);
    expect(
      spansFor({ days: 1, volume: 0.1, platform: "server" }).every(
        (item) => item.platform === "server",
      ),
    ).toBe(true);
  });

  it("should emit only browser spans without server children when the platform is browser", () => {
    const traffic = trafficFor({ days: 1, volume: 0.5, platform: "browser" });
    const spans = spansFor({ days: 1, volume: 0.5, platform: "browser" });
    expect(traffic.pageViews.length).toBeGreaterThan(50);
    expect(traffic.transactions).toHaveLength(0);
    expect(spans.every((item) => item.platform === "browser")).toBe(true);
    expect(spans.some((item) => item.op === "http.client")).toBe(true);
    expect(spans.filter((item) => item.isTransaction).every((item) => item.op === "pageload")).toBe(
      true,
    );
  });

  it("should spread browser requests across many domains", () => {
    const domains = new Set(
      spansFor({ days: 1, volume: 1, platform: "browser" })
        .filter((item) => item.op === "http.client")
        .map((item) => item.attributes[ATTR_URL_FULL])
        .filter((url) => url !== undefined)
        .map((url) => new URL(url).hostname.split(".").slice(-2).join(".")),
    );
    expect(domains.size).toBeGreaterThanOrEqual(10);
  });

  it("should include client errors and generated resource routes when generating server traffic", () => {
    const transactions = spansFor({ days: 1, volume: 0.5, platform: "server" }).filter(
      (item) => item.isTransaction,
    );
    const staticTransactions = new Set(
      serverRoutes.map((route) => `${route.method} ${route.route}`),
    );
    expect(
      transactions.some(
        (item) => (item.httpStatusCode ?? 0) >= 400 && (item.httpStatusCode ?? 0) < 500,
      ),
    ).toBe(true);
    expect(transactions.some((item) => !staticTransactions.has(item.transaction))).toBe(true);
  });
});
