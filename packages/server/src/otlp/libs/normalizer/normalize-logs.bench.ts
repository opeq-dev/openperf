import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  ATTR_HTTP_ROUTE,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from "@openperf/shared/attributes";
import { SeverityNumber } from "@opentelemetry/api";
import { expect, test } from "vite-plus/test";

import { DEFAULT_OTLP_LIMITS } from "../codec/constants";
import { decodeOtlpBody } from "../codec/decode-otlp-body";
import { buildLogsFixture } from "../testing";
import { normalizeLogs } from "./normalize-logs";

const RECORDS = 500;

const resource = {
  [ATTR_SERVICE_NAME]: "checkout",
  [ATTR_SERVICE_VERSION]: "1.4.0",
  [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: "production",
};

const stack = [
  "TypeError: Cannot read properties of undefined (reading 'total')",
  ...Array.from(
    { length: 20 },
    (_, frame) => `    at handler${frame} (/app/src/orders/step-${frame}.ts:${frame + 10}:15)`,
  ),
].join("\n");

const plain = await buildLogsFixture({
  resource,
  record: (logger) =>
    Array.from({ length: RECORDS }).forEach((_, record) =>
      logger.emit({
        severityNumber: SeverityNumber.INFO,
        body: `order ${record} accepted`,
        attributes: { [ATTR_HTTP_ROUTE]: "/orders/:id", "order.id": record },
      }),
    ),
});

const failed = await buildLogsFixture({
  resource,
  record: (logger) =>
    Array.from({ length: RECORDS }).forEach((_, record) =>
      logger.emit({
        severityNumber: SeverityNumber.ERROR,
        body: `order ${record} failed`,
        attributes: {
          [ATTR_EXCEPTION_TYPE]: "TypeError",
          [ATTR_EXCEPTION_MESSAGE]: "Cannot read properties of undefined (reading 'total')",
          [ATTR_EXCEPTION_STACKTRACE]: stack,
        },
      }),
    ),
});

test("should decode and normalize a batch of 500 log records", async ({ bench }) => {
  let logs = 0;

  await bench.compare(
    bench("without exceptions", () => {
      logs += normalizeLogs(
        decodeOtlpBody({
          body: plain.protobuf,
          contentType: "application/x-protobuf",
          limits: DEFAULT_OTLP_LIMITS,
          signal: "logs",
        }),
      ).logs.length;
    }),
    bench("with exceptions", () => {
      logs += normalizeLogs(
        decodeOtlpBody({
          body: failed.protobuf,
          contentType: "application/x-protobuf",
          limits: DEFAULT_OTLP_LIMITS,
          signal: "logs",
        }),
      ).logs.length;
    }),
  );

  expect(logs % RECORDS).toBe(0);
  expect(logs).toBeGreaterThan(0);
});
