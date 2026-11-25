import { describe, expect, it } from "bun:test";

import { ATTR_HTTP_ROUTE, ATTR_SERVICE_NAME } from "@openperf/shared/attributes";
import { SpanKind } from "@opentelemetry/api";
import { Writer } from "protobufjs";

import { buildTraceFixture } from "../../libs/testing";
import type { IExportTraceServiceRequest } from "../../wire";
import { DEFAULT_OTLP_LIMITS } from "./constants";
import { decodeOtlpBody } from "./decode-otlp-body";

const wrap = (field: number, payload: Uint8Array) => {
  return Writer.create()
    .uint32((field << 3) | 2)
    .bytes(payload)
    .finish();
};

const repeat = (entry: readonly number[], times: number) => {
  return new Uint8Array(Array.from({ length: times }, () => entry).flat());
};

const list = (times: number) => `[${Array.from({ length: times }, () => "{}").join(",")}]`;

const countedBodies = [
  {
    name: "log records",
    kind: "records",
    signal: "logs",
    used: 5,
    protobuf: wrap(1, wrap(2, repeat([0x12, 0], 3))),
    json: `{"resourceLogs":[{"scopeLogs":[{"logRecords":${list(3)}}]}]}`,
  },
  {
    name: "span events",
    kind: "records",
    signal: "traces",
    used: 6,
    protobuf: wrap(1, wrap(2, wrap(2, repeat([0x5a, 0], 3)))),
    json: `{"resourceSpans":[{"scopeSpans":[{"spans":[{"events":${list(3)}}]}]}]}`,
  },
  {
    name: "resource groups without records",
    kind: "records",
    signal: "logs",
    used: 3,
    protobuf: repeat([0x0a, 0], 3),
    json: `{"resourceLogs":${list(3)}}`,
  },
  {
    name: "attributes",
    kind: "attributes",
    signal: "logs",
    used: 3,
    protobuf: wrap(1, wrap(2, wrap(2, repeat([0x32, 0], 3)))),
    json: `{"resourceLogs":[{"scopeLogs":[{"logRecords":[{"attributes":${list(3)}}]}]}]}`,
  },
  {
    name: "values of a list attribute",
    kind: "attributes",
    signal: "logs",
    used: 3,
    protobuf: wrap(1, wrap(2, wrap(2, wrap(5, wrap(5, repeat([0x0a, 0], 3)))))),
    json: `{"resourceLogs":[{"scopeLogs":[{"logRecords":[{"body":{"arrayValue":{"values":${list(3)}}}}]}]}]}`,
  },
] as const;

const countedCases = countedBodies.flatMap(({ protobuf, json, ...rest }) => [
  { ...rest, encoding: "protobuf", body: protobuf, contentType: "application/x-protobuf" },
  { ...rest, encoding: "json", body: json, contentType: "application/json" },
]);

describe("decodeOtlpBody", () => {
  it.each(countedCases)(
    "should reject a $encoding body with more $name than the request may hold",
    ({ body, contentType, kind, signal, used }) => {
      expect(() =>
        decodeOtlpBody({
          body,
          contentType,
          limits: { ...DEFAULT_OTLP_LIMITS, [kind]: used - 1 },
          signal,
        }),
      ).toThrow(`OTLP payload holds more than ${used - 1} ${kind}`);
    },
  );

  it.each(countedCases)(
    "should accept a $encoding body whose $name reach the limit exactly",
    ({ body, contentType, kind, signal, used }) => {
      expect(() =>
        decodeOtlpBody({
          body,
          contentType,
          limits: { ...DEFAULT_OTLP_LIMITS, [kind]: used },
          signal,
        }),
      ).not.toThrow();
    },
  );

  it("should keep every AnyValue variant in its OTLP wrapper", async () => {
    const { protobuf } = await buildTraceFixture({
      resource: { [ATTR_SERVICE_NAME]: "checkout" },
      record: (tracer) => {
        tracer
          .startSpan("GET /orders/:id", {
            kind: SpanKind.SERVER,
            attributes: {
              [ATTR_HTTP_ROUTE]: "/orders/:id",
              "retry.count": 3,
              "cache.hit": false,
              "latency.ratio": 0.25,
              tags: ["a", "b"],
            },
          })
          .end();
      },
    });
    const document: IExportTraceServiceRequest = decodeOtlpBody({
      body: protobuf,
      contentType: "application/protobuf",
      limits: DEFAULT_OTLP_LIMITS,
      signal: "traces",
    });
    expect(document.resourceSpans?.[0]?.scopeSpans[0]?.spans?.[0]?.attributes).toEqual([
      { key: ATTR_HTTP_ROUTE, value: { stringValue: "/orders/:id" } },
      { key: "retry.count", value: { intValue: 3 } },
      { key: "cache.hit", value: { boolValue: false } },
      { key: "latency.ratio", value: { doubleValue: 0.25 } },
      {
        key: "tags",
        value: { arrayValue: { values: [{ stringValue: "a" }, { stringValue: "b" }] } },
      },
    ]);
  });

  it.each([
    { label: "documents that are not a list", body: '{"resourceSpans": 5}', signal: "traces" },
    { label: "groups that are not objects", body: '{"resourceLogs": ["nope"]}', signal: "logs" },
    { label: "a json array", body: "[]", signal: "traces" },
    { label: "text that is not json", body: "{", signal: "traces" },
  ] as const)("should reject a json body with $label", ({ body, signal }) => {
    expect(() =>
      decodeOtlpBody({
        body,
        contentType: "application/json",
        limits: DEFAULT_OTLP_LIMITS,
        signal,
      }),
    ).toThrow("Malformed OTLP payload");
  });

  it("should read a short field that closes a message longer than 127 bytes", () => {
    const event = Writer.create().uint32(18).string("e".repeat(200)).uint32(32).uint32(5).finish();
    const span = Writer.create().uint32(90).bytes(event).uint32(42).string("after").finish();
    const document: IExportTraceServiceRequest = decodeOtlpBody({
      body: wrap(1, wrap(2, wrap(2, span))),
      contentType: "application/x-protobuf",
      limits: DEFAULT_OTLP_LIMITS,
      signal: "traces",
    });

    expect(document.resourceSpans?.[0]?.scopeSpans[0]?.spans?.[0]).toMatchObject({
      name: "after",
      events: [{ droppedAttributesCount: 5 }],
    });
  });

  it("should skip a top-level field it does not know", () => {
    const unknown = Writer.create()
      .uint32(9 << 3)
      .uint32(7)
      .finish();
    const document: IExportTraceServiceRequest = decodeOtlpBody({
      body: new Uint8Array([...unknown, ...wrap(1, new Uint8Array())]),
      contentType: "application/x-protobuf",
      limits: DEFAULT_OTLP_LIMITS,
      signal: "traces",
    });

    expect(document.resourceSpans).toHaveLength(1);
  });

  it("should reject a protobuf body that ends in the middle of a field", () => {
    expect(() =>
      decodeOtlpBody({
        body: new Uint8Array([10, 200, 1, 10]),
        contentType: "application/x-protobuf",
        limits: DEFAULT_OTLP_LIMITS,
        signal: "traces",
      }),
    ).toThrow("Malformed OTLP payload");
  });

  it("should reject a content type that is neither json nor protobuf", () => {
    expect(() =>
      decodeOtlpBody({
        body: new Uint8Array(),
        contentType: "text/plain",
        limits: DEFAULT_OTLP_LIMITS,
        signal: "traces",
      }),
    ).toThrow("Unsupported OTLP content type");
  });

  it("should reject a json body nested past the maximum depth", () => {
    let body = '{"stringValue":"leaf"}';

    for (let depth = 0; depth < 70; depth += 1) {
      body = `{"arrayValue":{"values":[${body}]}}`;
    }

    expect(() =>
      decodeOtlpBody({
        body: `{"resourceLogs":[{"scopeLogs":[{"logRecords":[{"body":${body}}]}]}]}`,
        contentType: "application/json",
        limits: DEFAULT_OTLP_LIMITS,
        signal: "logs",
      }),
    ).toThrow("nesting levels");
  });
});
