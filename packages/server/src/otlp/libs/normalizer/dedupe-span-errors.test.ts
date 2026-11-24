import { describe, expect, it } from "bun:test";

import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_ROUTE,
  ATTR_SERVICE_NAME,
  ATTR_USER_ID,
} from "@openperf/shared/attributes";
import { context, SpanKind, trace, type Tracer } from "@opentelemetry/api";

import { buildTraceFixture } from "../../libs/testing";
import { DEFAULT_OTLP_LIMITS } from "../codec/constants";
import { decodeOtlpBody } from "../codec/decode-otlp-body";
import { assignSegmentIds } from "./assign-segment-ids";
import { dedupeSpanErrors } from "./dedupe-span-errors";
import { normalizeTraces } from "./normalize-traces";

const resource = { [ATTR_SERVICE_NAME]: "checkout" };

const boom = {
  name: "Error",
  message: "boom",
  stack: "Error: boom\n    at handler (/srv/app.ts:5:9)",
};

const ingest = (body: Uint8Array) => {
  const { spans, errors } = normalizeTraces(
    decodeOtlpBody({
      body,
      contentType: "application/json",
      limits: DEFAULT_OTLP_LIMITS,
      signal: "traces",
    }),
  );
  assignSegmentIds(spans);
  return { spans, errors: dedupeSpanErrors({ errors, spans }) };
};

const recordRequest = (tracer: Tracer, recordOnServer: boolean) => {
  const server = tracer.startSpan("GET", {
    kind: SpanKind.SERVER,
    attributes: {
      [ATTR_HTTP_REQUEST_METHOD]: "GET",
      [ATTR_HTTP_ROUTE]: "/boom",
      [ATTR_USER_ID]: "u-1",
    },
  });

  const parent = trace.setSpan(context.active(), server);
  const router = tracer.startSpan("router - /", { kind: SpanKind.INTERNAL }, parent);

  const handler = tracer.startSpan(
    "request handler - /boom",
    { kind: SpanKind.INTERNAL },
    trace.setSpan(parent, router),
  );

  const recording = recordOnServer ? [handler, router, server] : [handler, router];
  recording.forEach((span) => span.recordException(boom));
  [handler, router, server].forEach((span) => span.end());
};

const nowNanos = BigInt(Date.now()) * 1_000_000n;

const wireException = {
  name: "exception",
  timeUnixNano: String(nowNanos + 500n),
  attributes: [
    { key: "exception.type", value: { stringValue: "Error" } },
    { key: "exception.message", value: { stringValue: "boom" } },
    { key: "exception.stacktrace", value: { stringValue: boom.stack } },
  ],
};

const wireLayer = (spanId: string) => ({
  traceId: "5b8efff798038103d269b633813fc60c",
  spanId,
  parentSpanId: "aaaaaaaaaaaaaaaa",
  name: "layer",
  kind: 1,
  startTimeUnixNano: String(nowNanos),
  endTimeUnixNano: String(nowNanos + 1000n),
  attributes: [],
  events: [wireException],
  status: { code: 2 },
});

describe("dedupeSpanErrors", () => {
  it("should keep one error on the transaction span when every layer records the exception", async () => {
    const { json } = await buildTraceFixture({
      resource,
      record: (tracer) => recordRequest(tracer, true),
    });
    const { spans, errors } = await ingest(json);
    const server = spans.find((span) => span.isTransaction);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({
      transaction: "GET /boom",
      userId: "u-1",
      spanId: server?.spanId,
    });
  });

  it("should take the transaction and user from the segment when only layers record the exception", async () => {
    const { json } = await buildTraceFixture({
      resource,
      record: (tracer) => recordRequest(tracer, false),
    });
    const { spans, errors } = await ingest(json);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({
      transaction: "GET /boom",
      userId: "u-1",
      spanId: spans.find((span) => span.name === "router - /")?.spanId,
    });
  });

  it("should blame the segment transaction for an exception without a stack on a layer", async () => {
    const { json } = await buildTraceFixture({
      resource,
      record: (tracer) => {
        const server = tracer.startSpan("GET", {
          kind: SpanKind.SERVER,
          attributes: { [ATTR_HTTP_REQUEST_METHOD]: "GET", [ATTR_HTTP_ROUTE]: "/boom" },
        });
        const handler = tracer.startSpan(
          "request handler - /boom",
          { kind: SpanKind.INTERNAL },
          trace.setSpan(context.active(), server),
        );
        handler.recordException({ name: "Error", message: "boom" });
        [handler, server].forEach((span) => span.end());
      },
    });
    const { errors } = await ingest(json);
    expect(errors).toMatchObject([{ transaction: "GET /boom", culprit: "GET /boom" }]);
  });

  it("should keep different exceptions of one request apart", async () => {
    const { json } = await buildTraceFixture({
      resource,
      record: (tracer) => {
        const server = tracer.startSpan("GET", {
          kind: SpanKind.SERVER,
          attributes: { [ATTR_HTTP_REQUEST_METHOD]: "GET", [ATTR_HTTP_ROUTE]: "/boom" },
        });
        server.recordException(boom);
        server.recordException({ name: "TypeError", message: "x is undefined" });
        server.end();
      },
    });
    const { errors } = await ingest(json);
    expect(errors.map((error) => error.type)).toEqual(["Error", "TypeError"]);
  });

  it("should keep the same exception from two traces apart", async () => {
    const { json } = await buildTraceFixture({
      resource,
      record: (tracer) => {
        recordRequest(tracer, true);
        recordRequest(tracer, true);
      },
    });
    const { errors } = await ingest(json);
    expect(errors).toHaveLength(2);
    expect(new Set(errors.map((error) => error.traceId)).size).toBe(2);
  });

  it("should merge exceptions of sibling spans whose parent is missing from the batch", async () => {
    const document = {
      resourceSpans: [
        {
          resource: { attributes: [] },
          scopeSpans: [{ spans: [wireLayer("b7ad6b7169203331"), wireLayer("c7ad6b7169203332")] }],
        },
      ],
    };
    const { errors } = await ingest(new TextEncoder().encode(JSON.stringify(document)));
    expect(errors).toHaveLength(1);
    expect(errors[0]?.spanId).toBe("b7ad6b7169203331");
  });
});
