import { ProtobufLogsSerializer, ProtobufTraceSerializer } from "@opentelemetry/otlp-transformer";
import { describe, expect, it } from "vite-plus/test";

import { encodePartialSuccess } from "./encode-partial-success";

describe("encodePartialSuccess", () => {
  it("should encode a trace response the OpenTelemetry exporter reads back", () => {
    expect(
      ProtobufTraceSerializer.deserializeResponse(
        encodePartialSuccess({ rejected: 3, errorMessage: "missing span id" }),
      ),
    ).toMatchObject({ partialSuccess: { rejectedSpans: 3, errorMessage: "missing span id" } });
  });

  it("should encode a logs response the OpenTelemetry exporter reads back", () => {
    expect(
      ProtobufLogsSerializer.deserializeResponse(
        encodePartialSuccess({ rejected: 2, errorMessage: "too old" }),
      ),
    ).toMatchObject({ partialSuccess: { rejectedLogRecords: 2, errorMessage: "too old" } });
  });
});
