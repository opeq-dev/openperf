import { expect, test } from "vite-plus/test";
import { z } from "zod";

import { type FoldErrorGroups, getGroupKey } from "../../../errors";
import { buildTestErrorGroup } from "../../../errors/libs/testing";
import { buildTestErrorEvent } from "../../../testing";
import { processErrorIntake } from "./process-error-intake";

const ERRORS = 5000;
const PROJECTS = 20;
const FINGERPRINTS = 500;

const rows = Array.from({ length: ERRORS }, (_, error) =>
  JSON.stringify(
    buildTestErrorEvent({
      id: error.toString(16).padStart(26, "0"),
      projectId: `project-${error % PROJECTS}`,
      fingerprint: (error % FINGERPRINTS).toString(16).padStart(64, "0"),
      serviceName: "checkout",
      platform: "server",
      message: `Cannot read properties of undefined (reading 'total') for order ${error}`,
      culprit: `handler0 (/app/src/orders/step-${error % FINGERPRINTS}.ts)`,
      stack: [
        "TypeError: Cannot read properties of undefined (reading 'total')",
        ...Array.from(
          { length: 20 },
          (__, frame) =>
            `    at handler${frame} (/app/src/orders/step-${(error + frame) % FINGERPRINTS}.ts:${frame + 10}:15)`,
        ),
      ].join("\n"),
      transaction: "POST /orders",
      traceId: error.toString(16).padStart(32, "0"),
      spanId: error.toString(16).padStart(16, "0"),
      userId: `user-${error % 400}`,
      attributes: Object.fromEntries(
        Array.from({ length: 20 }, (__, attribute) => [
          `order.attribute.${attribute}`,
          `value ${(error + attribute) % 100}`,
        ]),
      ),
      resourceAttributes: {
        "deployment.environment.name": "production",
        "service.name": "checkout",
        "service.version": "1.4.0",
        "telemetry.sdk.language": "nodejs",
      },
      breadcrumbs: Array.from({ length: 20 }, (__, breadcrumb) => ({
        timestamp: `2026-09-01T09:59:${String(breadcrumb + 10)}.000Z`,
        category: breadcrumb % 2 === 0 ? "http" : "console",
        message: `GET /orders/${error} step ${breadcrumb}`,
        level: "info",
        data: { method: "GET", status_code: "200" },
      })),
    }),
  ),
).map((line) => z.record(z.string(), z.unknown()).parse(JSON.parse(line)));

const fold: FoldErrorGroups = (observations) =>
  Promise.resolve(
    new Map(
      observations.map((observation) => [
        getGroupKey(observation.projectId, observation.fingerprint),
        buildTestErrorGroup(observation, "unresolved"),
      ]),
    ),
  );

test("should prepare a batch of 5,000 queued errors for ClickHouse", async ({ bench }) => {
  let events = 0;

  await bench("processErrorIntake", async () => {
    const prepared = await processErrorIntake({
      rows,
      resolver: null,
      signal: new AbortController().signal,
      timeoutMs: 1000,
      fold,
    });

    events += prepared.find(({ table }) => table === "error_events")?.rows.length ?? 0;
  }).run();

  expect(events % ERRORS).toBe(0);
  expect(events).toBeGreaterThan(0);
});
