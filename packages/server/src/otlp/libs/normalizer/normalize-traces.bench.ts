import {
  ATTR_DB_QUERY_TEXT,
  ATTR_DB_SYSTEM_NAME,
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_HTTP_ROUTE,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
  ATTR_URL_PATH,
} from "@openperf/shared/attributes";
import { context, SpanKind, trace } from "@opentelemetry/api";
import { expect, test } from "vite-plus/test";

import { DEFAULT_OTLP_LIMITS } from "../codec/constants";
import { decodeOtlpBody } from "../codec/decode-otlp-body";
import { buildTraceFixture } from "../testing";
import { normalizeTraces } from "./normalize-traces";

const REQUESTS = 50;
const QUERIES_PER_REQUEST = 9;

const fixture = await buildTraceFixture({
  resource: {
    [ATTR_SERVICE_NAME]: "checkout",
    [ATTR_SERVICE_VERSION]: "1.4.0",
    [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: "production",
  },
  record: (tracer) =>
    Array.from({ length: REQUESTS }).forEach((_, request) => {
      const root = tracer.startSpan("GET /orders/:id", {
        kind: SpanKind.SERVER,
        attributes: {
          [ATTR_HTTP_REQUEST_METHOD]: "GET",
          [ATTR_HTTP_ROUTE]: "/orders/:id",
          [ATTR_HTTP_RESPONSE_STATUS_CODE]: 200,
          [ATTR_URL_PATH]: `/orders/${request}`,
        },
      });

      Array.from({ length: QUERIES_PER_REQUEST }).forEach((__, query) =>
        tracer
          .startSpan(
            "SELECT orders",
            {
              kind: SpanKind.CLIENT,
              attributes: {
                [ATTR_DB_SYSTEM_NAME]: "postgresql",
                [ATTR_DB_QUERY_TEXT]: `SELECT id, total, status FROM orders WHERE customer_id = ${request} AND status IN ('paid', 'shipped') LIMIT ${query + 1}`,
              },
            },
            trace.setSpan(context.active(), root),
          )
          .end(),
      );

      root.end();
    }),
});

test("should decode and normalize a batch of 500 spans", async ({ bench }) => {
  let spans = 0;

  await bench.compare(
    bench("protobuf", () => {
      spans += normalizeTraces(
        decodeOtlpBody({
          body: fixture.protobuf,
          contentType: "application/x-protobuf",
          limits: DEFAULT_OTLP_LIMITS,
          signal: "traces",
        }),
      ).spans.length;
    }),
    bench("json", () => {
      spans += normalizeTraces(
        decodeOtlpBody({
          body: fixture.json,
          contentType: "application/json",
          limits: DEFAULT_OTLP_LIMITS,
          signal: "traces",
        }),
      ).spans.length;
    }),
  );

  expect(spans % (REQUESTS * (QUERIES_PER_REQUEST + 1))).toBe(0);
  expect(spans).toBeGreaterThan(0);
});
