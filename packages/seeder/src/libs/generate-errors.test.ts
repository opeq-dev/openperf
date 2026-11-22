import { faker } from "@faker-js/faker/locale/en";
import { ATTR_USER_AGENT_ORIGINAL } from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { buildScenario } from "./build-scenario";
import { DAY_MS, HOUR_MS } from "./constants";
import { generateErrors } from "./generate-errors";
import { generateTraffic } from "./generate-traffic";
import { raisesOnSpan } from "./raises-on-span";
import { resolveRates } from "./resolve-rates";
import { buildSeedFixture, normalizeSeedFixture } from "./testing";

describe("generateErrors", () => {
  it("should derive distinct fingerprints and reproduce the catalog for the same seed", () => {
    faker.seed(1234);
    const first = buildScenario({ volume: 1 });
    faker.seed(1234);
    const second = buildScenario({ volume: 1 });
    expect(new Set(first.errors.map((item) => item.fingerprint)).size).toBe(first.errors.length);
    expect(first.errors.map((item) => item.fingerprint)).toEqual(
      second.errors.map((item) => item.fingerprint),
    );
  });

  it("should keep only the requested platform in the error catalog", () => {
    faker.seed(1234);
    const server = buildScenario({ volume: 1, platform: "server" });
    faker.seed(1234);
    const browser = buildScenario({ volume: 1, platform: "browser" });
    faker.seed(1234);
    const all = buildScenario({ volume: 1 });
    expect(server.errors.length).toBeGreaterThan(0);
    expect(browser.errors.length).toBeGreaterThan(0);
    expect(server.errors.every((item) => item.platform === "server")).toBe(true);
    expect(browser.errors.every((item) => item.platform === "browser")).toBe(true);
    expect(server.errors.length + browser.errors.length).toBe(all.errors.length);
  });

  it("should stop ended profiles before their own cutoff and keep occurring before it", () => {
    const fixture = buildSeedFixture({ seed: 5, days: 4 });
    const occurrences = generateErrors({ ...fixture, volume: 1, samples: [] });
    const ended = fixture.scenario.errors.find(
      (item) => item.profile === "ended" && (item.endedDaysAgo ?? 3) <= 3,
    );
    expect(ended).toBeDefined();
    const cutoff = fixture.window.to.getTime() - (ended?.endedDaysAgo ?? 3) * DAY_MS;
    const moments = occurrences
      .filter((item) => item.definition.key === ended?.key)
      .map((item) => item.atMs);
    expect(moments.length).toBeGreaterThan(0);
    expect(moments.every((moment) => moment < cutoff + HOUR_MS)).toBe(true);
  });

  it("should stop a silenced error at the moment it was silenced", () => {
    const fixture = buildSeedFixture({ seed: 5, days: 2 });
    const definition = fixture.scenario.errors.find(
      (item) => item.profile === "steady" && !(raisesOnSpan(item) && item.tie),
    );
    const silencedAt = fixture.window.to.getTime() - DAY_MS;
    const occurrences = generateErrors({
      ...fixture,
      volume: 1,
      samples: [],
      silences: new Map([[definition?.key ?? "", silencedAt]]),
    }).filter((item) => item.definition.key === definition?.key);
    expect(occurrences.length).toBeGreaterThan(0);
    expect(occurrences.every((item) => item.atMs < silencedAt)).toBe(true);
  });

  it("should tie an error to a trace at most once and inside its request", () => {
    const traffic = generateTraffic({
      ...buildSeedFixture({ seed: 9, days: 1 }),
      rates: resolveRates({ volume: 1 }),
      platform: "all",
    });
    const occurrences = generateErrors({
      ...buildSeedFixture({ seed: 9, days: 1 }),
      volume: 1,
      samples: [...traffic.transactions, ...traffic.pageViews],
    }).filter((item) => item.sample !== null);
    const keys = occurrences.map((item) => `${item.sample?.traceId}:${item.definition.key}`);
    expect(occurrences.length).toBeGreaterThan(10);
    expect(new Set(keys).size).toBe(keys.length);
    expect(
      occurrences.every((item) => {
        const startMs = Date.parse(item.sample?.timestamp ?? "");
        return item.atMs >= startMs && item.atMs <= startMs + (item.sample?.durationMs ?? 0);
      }),
    ).toBe(true);
  });

  it("should raise request exceptions only on requests that already failed", () => {
    const fixture = buildSeedFixture({ seed: 9, days: 1 });
    const traffic = generateTraffic({
      ...fixture,
      rates: resolveRates({ volume: 1 }),
      platform: "all",
    });
    const raised = generateErrors({
      ...fixture,
      volume: 1,
      samples: [...traffic.transactions, ...traffic.pageViews],
    }).filter((item) => raisesOnSpan(item.definition) && item.sample);
    const failures = traffic.transactions.filter((sample) => !sample.ok);
    expect(raised.length).toBeGreaterThan(0);
    expect(raised.length).toBeLessThanOrEqual(failures.length);
    expect(raised.every((item) => item.sample?.ok === false)).toBe(true);
  });

  it("should enrich browser errors with the client's user agent", () => {
    const errors = normalizeSeedFixture({ seed: 9, days: 2, volume: 1 }).errors.filter(
      (error) => error.platform === "browser",
    );
    expect(errors.length).toBeGreaterThan(5);
    expect(
      errors.every((error) => typeof error.attributes[ATTR_USER_AGENT_ORIGINAL] === "string"),
    ).toBe(true);
  });
});
