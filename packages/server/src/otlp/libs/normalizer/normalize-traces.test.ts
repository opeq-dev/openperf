import { describe, expect, it } from "bun:test";

import {
  ATTR_DB_QUERY_TEXT,
  ATTR_DB_SYSTEM_NAME,
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_HTTP_ROUTE,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  ATTR_URL_PATH,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { context, SpanKind, SpanStatusCode, trace } from "@opentelemetry/api";

import { buildTraceFixture } from "../../libs/testing";
import { DEFAULT_OTLP_LIMITS } from "../codec/constants";
import { decodeOtlpBody } from "../codec/decode-otlp-body";
import { normalizeTraces } from "./normalize-traces";

const backendResource = {
  [ATTR_SERVICE_NAME]: "checkout",
  [ATTR_SERVICE_VERSION]: "1.4.0",
  [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: "production",
};

const browserResource = { [ATTR_SERVICE_NAME]: "shop-web", [OPENPERF_ATTR.source]: "browser" };

const normalizeFixture = async (params: Parameters<typeof buildTraceFixture>[0]) =>
  normalizeTraces(
    decodeOtlpBody({
      body: (await buildTraceFixture(params)).json,
      contentType: "application/json",
      limits: DEFAULT_OTLP_LIMITS,
      signal: "traces",
    }),
  );

const nowNanos = BigInt(Date.now()) * 1_000_000n;

const DAY_NANOS = 86_400n * 1_000_000_000n;

const MINUTE_NANOS = 60n * 1_000_000_000n;

const wireSpan = ([traceId, spanId, parentSpanId]: [string, string, string?]) => ({
  traceId,
  spanId,
  ...(parentSpanId === undefined ? {} : { parentSpanId }),
  name: "n",
  kind: 1,
  startTimeUnixNano: String(nowNanos),
  endTimeUnixNano: String(nowNanos + 1000n),
  attributes: [],
  droppedAttributesCount: 0,
  events: [],
  droppedEventsCount: 0,
  links: [],
  droppedLinksCount: 0,
  status: { code: 0 },
});

const datedSpan = (spanId: string, [start, end = start + 1000n]: [bigint, bigint?]) => ({
  ...wireSpan(["0af7651916cd43dd8448eb211c80319c", spanId]),
  startTimeUnixNano: String(start),
  endTimeUnixNano: String(end),
});

const traceDocument = <T>(spans: T[]) => ({
  resourceSpans: [
    { resource: { attributes: [], droppedAttributesCount: 0 }, scopeSpans: [{ spans }] },
  ],
});

describe("normalizeTraces", () => {
  it("should mark a server span as the transaction named after its route", async () => {
    const { spans, errors } = await normalizeFixture({
      resource: backendResource,
      record: (tracer) => {
        const root = tracer.startSpan("GET", {
          kind: SpanKind.SERVER,
          attributes: {
            [ATTR_HTTP_REQUEST_METHOD]: "GET",
            [ATTR_HTTP_ROUTE]: "/orders/:id",
            [ATTR_HTTP_RESPONSE_STATUS_CODE]: 200,
          },
        });
        tracer
          .startSpan(
            "SELECT orders",
            { kind: SpanKind.CLIENT, attributes: { [ATTR_DB_SYSTEM_NAME]: "postgresql" } },
            trace.setSpan(context.active(), root),
          )
          .end();
        root.setStatus({ code: SpanStatusCode.OK });
        root.end();
      },
    });
    const root = spans.find((span) => span.isRoot);
    expect(errors).toEqual([]);
    expect(root).toMatchObject({
      isTransaction: true,
      transaction: "GET /orders/:id",
      op: "http.server",
      status: "ok",
      httpStatusCode: 200,
      environment: "production",
      resourceAttributes: backendResource,
    });
    expect(root?.attributes[ATTR_SERVICE_NAME]).toBeUndefined();
    expect(spans.find((span) => !span.isRoot)).toMatchObject({
      isTransaction: false,
      transaction: "",
      op: "db",
      parentSpanId: root?.spanId,
      traceId: root?.traceId,
    });
  });

  it("should produce the same rows from the JSON and protobuf encodings", async () => {
    const fixture = await buildTraceFixture({
      resource: backendResource,
      record: (tracer) => {
        const span = tracer.startSpan("SELECT orders", {
          kind: SpanKind.CLIENT,
          attributes: {
            [ATTR_DB_SYSTEM_NAME]: "postgresql",
            [ATTR_DB_QUERY_TEXT]: "SELECT * FROM orders WHERE id = 42",
            "url.full": "https://user:secret@shop.test/orders?token=abc&page=2",
            "retry.count": 3,
            "cache.hit": false,
            "latency.ratio": 0.25,
            tags: ["a", "b"],
          },
        });
        span.addEvent("checkpoint", { step: 1 });
        span.recordException(new TypeError("cart is undefined"));
        span.end();
      },
    });
    const [fromJson, fromProtobuf] = [
      { body: fixture.json, contentType: "application/json" },
      { body: fixture.protobuf, contentType: "application/x-protobuf" },
    ].map((encoded) =>
      normalizeTraces(
        decodeOtlpBody({ ...encoded, limits: DEFAULT_OTLP_LIMITS, signal: "traces" }),
        { createId: () => "id" },
      ),
    );
    expect(fromProtobuf?.spans).toHaveLength(1);
    expect(fromProtobuf?.errors).toHaveLength(1);
    expect(fromProtobuf).toEqual(fromJson);
  });

  it("should read an exception from its own event and not from the span or the resource", async () => {
    const { spans, errors } = await normalizeFixture({
      resource: { ...backendResource, [ATTR_HTTP_ROUTE]: "/resource", "db.system": "postgresql" },
      record: (tracer) => {
        const span = tracer.startSpan("job", {
          attributes: {
            "exception.type": "SpanError",
            "exception.stacktrace": "SpanError: stale\n    at stale (/srv/stale.ts:1:1)",
          },
        });
        span.addEvent("exception", { "exception.message": "amount is undefined" });
        span.end();
      },
    });

    expect(spans).toEqual([
      expect.objectContaining({ transaction: "job", httpRoute: null, dbSystem: null }),
    ]);
    expect(errors).toEqual([
      expect.objectContaining({ type: "Error", message: "amount is undefined", stack: null }),
    ]);
  });

  it("should report an exception event as an error linked to its span", async () => {
    const { spans, errors } = await normalizeFixture({
      resource: backendResource,
      record: (tracer) => {
        const span = tracer.startSpan("POST", {
          kind: SpanKind.SERVER,
          attributes: { [ATTR_HTTP_REQUEST_METHOD]: "POST", [ATTR_HTTP_ROUTE]: "/pay" },
        });
        span.recordException({
          name: "TypeError",
          message: "amount is undefined",
          stack: "TypeError: amount is undefined\n    at charge (/srv/pay.ts:12:3)",
        });
        span.setStatus({ code: SpanStatusCode.ERROR, message: "amount is undefined" });
        span.end();
      },
    });
    expect(errors).toEqual([
      expect.objectContaining({
        type: "TypeError",
        message: "amount is undefined",
        transaction: "POST /pay",
        culprit: "charge (/srv/pay.ts)",
        traceId: spans[0]?.traceId,
        spanId: spans[0]?.spanId,
      }),
    ]);
  });

  it.each([
    {
      language: "java",
      culprit: "com.shop.Orders.load (com/shop/Orders.java)",
      stackAt: (line: number) =>
        [
          "java.lang.IllegalStateException: order not found",
          "\tat org.springframework.util.Assert.state(Assert.java:76)",
          `\tat com.shop.Orders.load(Orders.java:${line})`,
        ].join("\n"),
    },
    {
      language: "go",
      culprit: "github.com/acme/shop/orders.(*Service).Place (/src/orders/orders.go)",
      stackAt: (line: number) =>
        [
          "goroutine 1 [running]:",
          "go.opentelemetry.io/otel/sdk/trace.recordStackTrace(...)",
          "\t/go/pkg/mod/go.opentelemetry.io/otel/sdk@v1.47.0/trace/span.go:527",
          "github.com/acme/shop/orders.(*Service).Place(0x6c6e24924460?)",
          `\t/src/orders/orders.go:${line} +0x174`,
        ].join("\n"),
    },
  ])(
    "should blame the application frame of a $language stack and group it whatever its line",
    async ({ language, culprit, stackAt }) => {
      const [first, second] = await Promise.all(
        [17, 42].map(async (line) => {
          const { errors } = await normalizeFixture({
            resource: { ...backendResource, [ATTR_TELEMETRY_SDK_LANGUAGE]: language },
            record: (tracer) => {
              const span = tracer.startSpan("place");
              span.recordException({ name: "Failure", message: "x", stack: stackAt(line) });
              span.end();
            },
          });

          return errors[0];
        }),
      );

      expect(first?.culprit).toBe(culprit);
      expect(second?.fingerprint).toBe(first?.fingerprint);
    },
  );

  it("should keep a failed span without an exception event out of the errors", async () => {
    const { spans, errors } = await normalizeFixture({
      resource: backendResource,
      record: (tracer) => {
        const span = tracer.startSpan("cron");
        span.setStatus({ code: SpanStatusCode.ERROR, message: "timed out" });
        span.end();
      },
    });
    expect(errors).toEqual([]);
    expect(spans[0]).toMatchObject({ status: "error", statusMessage: "timed out" });
  });

  it("should normalize ids and reject spans whose ids are not ids", () => {
    const upper = "0AF7651916CD43DD8448EB211C80319C";
    const { spans, rejectedSpans } = normalizeTraces(
      traceDocument([
        wireSpan([upper, "B7AD6B7169203331", "0000000000000000"]),
        wireSpan([
          Buffer.from(upper, "hex").toString("base64"),
          Buffer.from("b7ad6b7169203331", "hex").toString("base64"),
        ]),
        wireSpan(["not-an-id", "b7ad6b7169203331"]),
        wireSpan([upper, ""]),
      ]),
    );
    expect(rejectedSpans).toBe(2);
    expect(spans.map((item) => [item.traceId, item.spanId, item.parentSpanId])).toEqual([
      [upper.toLowerCase(), "b7ad6b7169203331", null],
      [upper.toLowerCase(), "b7ad6b7169203331", null],
    ]);
  });

  it("should keep spans dated inside the accepted window and reject the rest", () => {
    const { spans, rejectedSpans } = normalizeTraces(
      traceDocument([
        datedSpan("0000000000000001", [nowNanos - 6n * DAY_NANOS]),
        datedSpan("0000000000000002", [nowNanos + 9n * MINUTE_NANOS]),
        datedSpan("0000000000000003", [nowNanos - 8n * DAY_NANOS]),
        datedSpan("0000000000000004", [nowNanos + 11n * MINUTE_NANOS]),
        datedSpan("0000000000000005", [nowNanos, nowNanos + 11n * MINUTE_NANOS]),
        datedSpan("0000000000000006", [1n]),
        datedSpan("0000000000000007", [0xff_ff_ff_ff_ff_ff_ff_ffn]),
      ]),
    );
    expect(spans.map((span) => span.spanId)).toEqual(["0000000000000001", "0000000000000002"]);
    expect(rejectedSpans).toBe(5);
  });

  it("should date spans against the given clock and name errors with the given ids", () => {
    const past = nowNanos - 30n * DAY_NANOS;
    const { spans, errors, rejectedSpans } = normalizeTraces(
      traceDocument([
        {
          ...datedSpan("0000000000000001", [past]),
          events: [
            {
              name: "exception",
              timeUnixNano: String(past),
              attributes: [{ key: "exception.type", value: { stringValue: "TypeError" } }],
              droppedAttributesCount: 0,
            },
          ],
        },
      ]),
      { now: past, createId: (timestamp) => `error-${timestamp}` },
    );
    expect(rejectedSpans).toBe(0);
    expect(errors.map((error) => error.id)).toEqual([`error-${spans[0]?.startTime}`]);
  });

  it("should date a span event at the span start when its own time is outside the window", () => {
    const { spans, errors } = normalizeTraces(
      traceDocument([
        {
          ...wireSpan(["0af7651916cd43dd8448eb211c80319c", "b7ad6b7169203331"]),
          events: [
            {
              name: "exception",
              timeUnixNano: String(nowNanos - 30n * DAY_NANOS),
              attributes: [
                { key: "exception.type", value: { stringValue: "TypeError" } },
                { key: "exception.message", value: { stringValue: "boom" } },
              ],
              droppedAttributesCount: 0,
            },
          ],
        },
      ]),
    );
    expect(spans[0]?.events[0]?.timestamp).toBe(spans[0]?.startTime);
    expect(errors[0]?.timestamp).toBe(spans[0]?.startTime);
  });

  it.each([
    ["attributes that are not a list", { attributes: {} }],
    ["an attribute that is not an object", { attributes: [null] }],
    ["events that are not a list", { events: {} }],
    ["a name that is not a string", { name: 5 }],
    ["an event name that is not a string", { events: [{ name: 5 }] }],
    [
      "an array value whose items are not a list",
      { attributes: [{ key: "tags", value: { arrayValue: { values: {} } } }] },
    ],
  ])("should reject a span with %s as a malformed payload", (_, fields) => {
    const document = decodeOtlpBody({
      body: JSON.stringify(
        traceDocument([
          {
            ...wireSpan(["0af7651916cd43dd8448eb211c80319c", "b7ad6b7169203331"]),
            ...fields,
          },
        ]),
      ),
      contentType: "application/json",
      limits: DEFAULT_OTLP_LIMITS,
      signal: "traces",
    });

    expect(() => normalizeTraces(document)).toThrow("Malformed OTLP payload");
  });

  it("should read an array value without items as an empty list", () => {
    const { spans } = normalizeTraces(
      decodeOtlpBody({
        body: JSON.stringify(
          traceDocument([
            {
              ...wireSpan(["0af7651916cd43dd8448eb211c80319c", "b7ad6b7169203331"]),
              attributes: [
                { key: "tags", value: { arrayValue: {} } },
                { key: "retry.count", value: { intValue: 3 } },
              ],
            },
          ]),
        ),
        contentType: "application/json",
        limits: DEFAULT_OTLP_LIMITS,
        signal: "traces",
      }),
    );

    expect(spans[0]?.attributes).toMatchObject({ "retry.count": "3" });
  });

  it("should treat a browser report span as an instant grouped by its page", async () => {
    const { spans } = await normalizeFixture({
      resource: browserResource,
      record: (tracer) => {
        tracer
          .startSpan("web.vitals", {
            attributes: {
              [OPENPERF_ATTR.op]: "web.vitals",
              [OPENPERF_ATTR.transaction]: "/cart",
              [ATTR_URL_PATH]: "/cart?promo=1",
              [`${OPENPERF_ATTR.measurementPrefix}lcp`]: 1834.5,
            },
          })
          .end();
      },
    });
    expect(spans[0]).toMatchObject({
      op: "web.vitals",
      isTransaction: false,
      transaction: "/cart",
      measurements: { lcp: 1834.5 },
    });
  });

  it("should name a pageload transaction after its route and not its child requests", async () => {
    const { spans } = await normalizeFixture({
      resource: browserResource,
      record: (tracer) => {
        const pageload = tracer.startSpan("pageload", {
          attributes: {
            [OPENPERF_ATTR.op]: "pageload",
            [OPENPERF_ATTR.transaction]: "/products/:id",
            [ATTR_URL_PATH]: "/products/17",
          },
        });
        tracer
          .startSpan(
            "GET",
            { kind: SpanKind.CLIENT, attributes: { [ATTR_HTTP_REQUEST_METHOD]: "GET" } },
            trace.setSpan(context.active(), pageload),
          )
          .end();
        pageload.end();
      },
    });
    expect(spans.map((span) => [span.op, span.isTransaction, span.transaction])).toEqual([
      ["http.client", false, ""],
      ["pageload", true, "/products/:id"],
    ]);
  });

  it("should sanitize the query text before storing it", async () => {
    const { spans } = await normalizeFixture({
      resource: backendResource,
      record: (tracer) => {
        tracer
          .startSpan("SELECT users", {
            kind: SpanKind.CLIENT,
            attributes: {
              [ATTR_DB_SYSTEM_NAME]: "postgresql",
              [ATTR_DB_QUERY_TEXT]: "SELECT * FROM users WHERE email = 'a@b.co' AND id IN (1, 2)",
            },
          })
          .end();
      },
    });
    expect(spans[0]?.attributes[ATTR_DB_QUERY_TEXT]).toBe(
      "SELECT * FROM users WHERE email = ? AND id IN (?)",
    );
    expect(spans[0]?.description).toBe("SELECT * FROM users WHERE email = ? AND id IN (?)");
  });

  it("should keep a browser span and drop the noise exception it recorded", async () => {
    const { spans, errors, noiseErrors } = await normalizeFixture({
      resource: browserResource,
      record: (tracer) => {
        const span = tracer.startSpan("pageload");
        span.recordException({ name: "Error", message: "Extension context invalidated." });
        span.end();
      },
    });

    expect(spans).toHaveLength(1);
    expect(errors).toEqual([]);
    expect(noiseErrors).toBe(1);
  });

  it.each([
    {
      name: "the recommended parameters",
      filteredQueryParams: null,
      query: "token=FILTERED&invite=7",
    },
    {
      name: "the parameters a project lists",
      filteredQueryParams: ["invite"],
      query: "token=abc&invite=FILTERED",
    },
  ])("should filter $name in the URL of a span", ({ filteredQueryParams, query }) => {
    const { spans } = normalizeTraces(
      {
        resourceSpans: [
          {
            scopeSpans: [
              {
                spans: [
                  {
                    ...datedSpan("0000000000000001", [nowNanos]),
                    attributes: [
                      {
                        key: "url.full",
                        value: { stringValue: "https://api.test/orders?token=abc&invite=7" },
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      { filteredQueryParams, now: nowNanos },
    );

    expect(spans[0]?.attributes["url.full"]).toBe(`https://api.test/orders?${query}`);
  });
});
