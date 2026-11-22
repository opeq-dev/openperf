import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  ATTR_URL_PATH,
  ATTR_USER_EMAIL,
  ATTR_USER_ID,
  OPENPERF_ATTR,
  TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
} from "@openperf/shared/attributes";
import { gzipSync } from "fflate";
import { expect, test } from "vite-plus/test";

import type { BreadcrumbRecord } from "../../../core";
import { SEVERITY_NUMBER_FATAL } from "../../constants";
import type { LogRecord } from "../../types";
import { encodeLogs } from "./encode-logs";
import { toOtlpAttributes } from "./to-otlp-attributes";

const BREADCRUMBS = 100;
const FRAMES = 50;
const START_MS = 1_790_000_000_000;

const resource = toOtlpAttributes({
  [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: "production",
  [ATTR_SERVICE_NAME]: "storefront",
  [ATTR_SERVICE_VERSION]: "1.4.0",
  [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
});

const breadcrumbs = Array.from({ length: BREADCRUMBS / 4 }).flatMap((_, step) => {
  const timestamp = new Date(START_MS + step * 1000).toISOString();

  return [
    {
      category: "navigation",
      data: { from: `/orders/${step}`, to: `/orders/${step + 1}` },
      level: "info",
      timestamp,
    },
    {
      category: "fetch",
      data: { method: "GET", status_code: 200, url: `https://api.app.test/orders/${step + 1}` },
      level: "info",
      timestamp,
    },
    {
      category: "ui.click",
      data: {},
      level: "info",
      message: "main.orders > table.order-list > button.order-row.is-unpaid",
      timestamp,
    },
    {
      category: "console",
      data: {},
      level: "warn",
      message: `Order ${step + 1} has no shipping address`,
      timestamp,
    },
  ] satisfies BreadcrumbRecord[];
});

const buildLogs = (count: number) => {
  return Array.from({ length: count }, (_, index): LogRecord => {
    return {
      attributes: {
        plan: "team",
        [ATTR_USER_ID]: "user-42",
        [ATTR_USER_EMAIL]: "ada@app.test",
        [ATTR_URL_PATH]: "/orders/25",
        [ATTR_EXCEPTION_TYPE]: "TypeError",
        [ATTR_EXCEPTION_MESSAGE]: `Cannot read properties of undefined (reading 'total${index}')`,
        [ATTR_EXCEPTION_STACKTRACE]: [
          `TypeError: Cannot read properties of undefined (reading 'total${index}')`,
          ...Array.from({ length: FRAMES }, (__, frame) => {
            return `    at handler${frame} (https://app.test/assets/app-4f2a.js:1:${(index * FRAMES + frame) * 120 + 7})`;
          }),
        ].join("\n"),
        [OPENPERF_ATTR.errorId]: index.toString(16).padStart(32, "0"),
        [OPENPERF_ATTR.errorHandled]: false,
      },
      body: `Cannot read properties of undefined (reading 'total${index}')`,
      breadcrumbs,
      severityNumber: SEVERITY_NUMBER_FATAL,
      spanId: index.toString(16).padStart(16, "0"),
      timeMs: START_MS + 25_000 + index * 3.7,
      traceId: "0af7651916cd43dd8448eb211c80319c",
    };
  });
};

test.for([1, 10, 100])(
  "should encode and gzip a batch of size %i where each error has 100 breadcrumbs and 50 frames",
  async (count, { bench }) => {
    const logs = buildLogs(count);
    let bytes = 0;

    await bench.compare(
      bench("encode", () => {
        bytes += encodeLogs({ logs, resource }).length;
      }),
      bench("encode + gzip", () => {
        bytes += gzipSync(new TextEncoder().encode(encodeLogs({ logs, resource }))).length;
      }),
      bench("encode + gzip level 1", () => {
        bytes += gzipSync(new TextEncoder().encode(encodeLogs({ logs, resource })), {
          level: 1,
        }).length;
      }),
    );

    expect(bytes).toBeGreaterThan(0);
  },
);
