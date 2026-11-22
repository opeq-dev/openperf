import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_SERVER_ADDRESS,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  ATTR_URL_FULL,
  ATTR_USER_EMAIL,
  ATTR_USER_ID,
  TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
} from "@openperf/shared/attributes";
import { gzipSync } from "fflate";
import { expect, test } from "vite-plus/test";

import type { SpanRecord } from "../../types";
import { encodeTraces } from "./encode-traces";
import { toOtlpAttributes } from "./to-otlp-attributes";

const SPANS = 100;
const START_MS = 1_790_000_000_000;

const resource = toOtlpAttributes({
  [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: "production",
  [ATTR_SERVICE_NAME]: "storefront",
  [ATTR_SERVICE_VERSION]: "1.4.0",
  [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
});

const spans = Array.from({ length: SPANS }, (_, index): SpanRecord => {
  return {
    attributes: {
      plan: "team",
      [ATTR_USER_ID]: "user-42",
      [ATTR_USER_EMAIL]: "ada@app.test",
      [ATTR_HTTP_REQUEST_METHOD]: "GET",
      [ATTR_SERVER_ADDRESS]: "api.app.test",
      [ATTR_URL_FULL]: `https://api.app.test/orders/${index}?expand=items,customer&page=${index % 7}&sort=-created_at`,
      [ATTR_HTTP_RESPONSE_STATUS_CODE]: 200,
    },
    endTimeMs: START_MS + index * 40 + 87.4,
    events: [],
    failed: false,
    kind: "client",
    name: "GET",
    parentSpanId: "b7ad6b7169203331",
    spanId: index.toString(16).padStart(16, "0"),
    startTimeMs: START_MS + index * 40 + 0.2,
    traceId: "0af7651916cd43dd8448eb211c80319c",
  };
});

test("should encode and gzip a batch of 100 fetch spans", async ({ bench }) => {
  let bytes = 0;

  await bench.compare(
    bench("encode", () => {
      bytes += encodeTraces({ resource, spans }).length;
    }),
    bench("encode + gzip", () => {
      bytes += gzipSync(new TextEncoder().encode(encodeTraces({ resource, spans }))).length;
    }),
    bench("encode + gzip level 1", () => {
      bytes += gzipSync(new TextEncoder().encode(encodeTraces({ resource, spans })), {
        level: 1,
      }).length;
    }),
  );

  expect(bytes).toBeGreaterThan(0);
});
