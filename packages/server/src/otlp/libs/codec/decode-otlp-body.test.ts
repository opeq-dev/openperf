import { ATTR_HTTP_ROUTE, ATTR_SERVICE_NAME } from "@openperf/shared/attributes";
import { SpanKind } from "@opentelemetry/api";
import { describe, expect, it } from "vite-plus/test";

import { buildTraceFixture } from "../../libs/testing";
import type { IExportTraceServiceRequest } from "../../wire";
import { decodeOtlpBody } from "./decode-otlp-body";

describe("decodeOtlpBody", () => {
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
  ] as const)("should reject a json body with $label", ({ body, signal }) => {
    expect(() => decodeOtlpBody({ body, contentType: "application/json", signal })).toThrow(
      "Malformed OTLP payload",
    );
  });

  it("should reject a protobuf body that ends in the middle of a field", () => {
    expect(() =>
      decodeOtlpBody({
        body: new Uint8Array([10, 200, 1, 10]),
        contentType: "application/x-protobuf",
        signal: "traces",
      }),
    ).toThrow("Malformed OTLP payload");
  });

  it("should reject a content type that is neither json nor protobuf", () => {
    expect(() =>
      decodeOtlpBody({ body: new Uint8Array(), contentType: "text/plain", signal: "traces" }),
    ).toThrow("Unsupported OTLP content type");
  });
});
