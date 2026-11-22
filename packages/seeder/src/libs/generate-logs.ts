import { faker } from "@faker-js/faker/locale/en";
import { type Platform, type Severity } from "@openperf/shared";

import { HOUR_MS } from "./constants";
import type { SeedPlatform } from "./constants";
import { createResource } from "./create-resource";
import { isSeededPlatform } from "./is-seeded-platform";
import type { SeedHour } from "./list-seed-hours";
import type { ErrorOccurrence, LogDraft, Scenario, TrafficSample } from "./types";

const scopes: Record<string, string> = {
  web: "web/router",
  api: "api/http",
  orders: "orders/checkout",
  payments: "payments/charges",
  worker: "worker/jobs",
};

interface LogOfParams {
  attributes: Record<string, string>;
  body: string;
  environment: string;
  platform: Platform;
  resourceAtMs?: number | undefined;
  scenario: Scenario;
  serviceName: string;
  severity: Severity;
  spanId: null | string;
  timestampMs: number;
  traceId: null | string;
}

const logOf = (params: LogOfParams): LogDraft => ({
  timestampMs: params.timestampMs,
  observedMs: params.timestampMs + 30 + faker.number.int(60),
  severity: params.severity,
  body: params.body,
  traceId: params.traceId,
  spanId: params.spanId,
  scope: scopes[params.serviceName] ?? "app",
  attributes: params.attributes,
  resource: createResource({
    scenario: params.scenario,
    service: params.serviceName,
    environment: params.environment,
    moment: new Date(params.resourceAtMs ?? params.timestampMs),
    platform: params.platform,
  }),
});

interface AppLineOfParams {
  sample: TrafficSample;
  scenario: Scenario;
}

const appLineOf = (params: AppLineOfParams): LogDraft => {
  const { scenario, sample } = params;
  const product = faker.helpers.arrayElement(scenario.products);

  const body = (() => {
    switch (sample.serviceName) {
      case "api": {
        return faker.helpers.arrayElement([
          `cache miss for ${product}`,
          `serialized ${faker.number.int({ min: 2, max: 40 })} products`,
        ]);
      }
      case "orders": {
        return faker.helpers.arrayElement([
          `order placed for ${product}`,
          `cart updated (+${faker.number.int({ min: 1, max: 5 })} items)`,
        ]);
      }
      case "payments": {
        return faker.helpers.arrayElement([
          `charge captured (${faker.number.int({ min: 8, max: 240 })}.00 USD)`,
          `payment method lookup finished in ${faker.number.int({ min: 4, max: 60 })}ms`,
        ]);
      }
      default: {
        return `request context built for ${sample.transaction}`;
      }
    }
  })();

  return logOf({
    scenario,
    timestampMs: Date.parse(sample.timestamp) + faker.number.int(Math.min(50, sample.durationMs)),
    resourceAtMs: Date.parse(sample.timestamp),
    severity: faker.datatype.boolean(0.15) ? "debug" : "info",
    body,
    serviceName: sample.serviceName,
    environment: sample.environment,
    platform: sample.platform,
    traceId: sample.traceId,
    spanId: sample.rootSpanId,
    attributes: { "request.id": sample.requestId },
  });
};

interface GenerateLogsParams {
  failures: readonly ErrorOccurrence[];
  hours: readonly SeedHour[];
  platform: SeedPlatform;
  samples: readonly TrafficSample[];
  scenario: Scenario;
  volume: number;
}

export const generateLogs = (params: GenerateLogsParams): LogDraft[] => {
  const samples = params.samples.filter((sample) => sample.platform === "server");

  return [
    ...samples.map((sample) =>
      logOf({
        scenario: params.scenario,
        timestampMs: Date.parse(sample.timestamp) + sample.durationMs,
        resourceAtMs: Date.parse(sample.timestamp),
        severity: sample.ok ? "info" : "error",
        body: `${sample.transaction} ${sample.status} in ${sample.durationMs}ms`,
        serviceName: sample.serviceName,
        environment: sample.environment,
        platform: sample.platform,
        traceId: sample.traceId,
        spanId: sample.rootSpanId,
        attributes: { "request.id": sample.requestId },
      }),
    ),
    ...samples.flatMap((sample) =>
      faker.helpers.multiple(() => appLineOf({ scenario: params.scenario, sample }), {
        count: faker.number.int(3),
      }),
    ),
    ...params.failures.map((failure) =>
      logOf({
        scenario: params.scenario,
        timestampMs: failure.atMs,
        resourceAtMs: failure.sample ? Date.parse(failure.sample.timestamp) : failure.atMs,
        severity: "error",
        body: `${failure.definition.type}: ${failure.message}`,
        serviceName: failure.serviceName,
        environment: failure.environment,
        platform: failure.definition.platform,
        traceId: failure.sample?.traceId ?? null,
        spanId: failure.sample?.rootSpanId ?? null,
        attributes: { "request.id": failure.requestId },
      }),
    ),
    ...(isSeededPlatform({ seed: params.platform, platform: "server" })
      ? params.hours.flatMap((hour) =>
          faker.helpers.multiple(
            () =>
              logOf({
                scenario: params.scenario,
                timestampMs: hour.start.getTime() + faker.number.int(HOUR_MS - 1000),
                severity: faker.datatype.boolean(0.1) ? "warn" : "info",
                body: faker.helpers.arrayElement([
                  `export batch finished (${faker.number.int({ min: 3, max: 90 })} jobs)`,
                  `cache warmed for ${faker.helpers.arrayElement(params.scenario.products)}`,
                  `queue depth above threshold (${faker.number.int({ min: 120, max: 900 })})`,
                ]),
                serviceName: "worker",
                environment: faker.helpers.arrayElement(["production", "production", "staging"]),
                platform: "server",
                traceId: null,
                spanId: null,
                attributes: {},
              }),
            { count: Math.max(1, Math.round(2 * params.volume * hour.factor)) },
          ),
        )
      : []),
  ];
};
