import { ProtobufLogsSerializer } from "@opentelemetry/otlp-transformer";
import { describe, expect, it } from "vite-plus/test";

import { createOtlpSuccess } from "./create-otlp-success";

const requestOf = (contentType: string) =>
  new Request("http://localhost/v1/traces", { headers: { "content-type": contentType } });

describe("createOtlpSuccess", () => {
  it.each([
    { contentType: "application/x-protobuf", body: "" },
    { contentType: "application/json", body: "{}" },
  ])(
    "should answer $contentType with an empty body of the same type",
    async ({ contentType, body }) => {
      const response = createOtlpSuccess({ request: requestOf(contentType), signal: "traces" });
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe(contentType);
      expect(await response.text()).toBe(body);
    },
  );

  it.each([
    {
      signal: "traces" as const,
      partialSuccess: {
        rejectedSpans: 2,
        errorMessage:
          "Spans without a valid trace or span id, or dated outside the accepted time window, were rejected",
      },
    },
    {
      signal: "logs" as const,
      partialSuccess: {
        rejectedLogRecords: 2,
        errorMessage: "Log records dated outside the accepted time window were rejected",
      },
    },
  ])(
    "should report rejected $signal as a partial success in json",
    async ({ signal, partialSuccess }) => {
      const response = createOtlpSuccess({
        request: requestOf("application/json"),
        signal,
        rejected: 2,
      });
      expect(await response.json()).toEqual({ partialSuccess });
    },
  );

  it("should report rejected log records as a partial success in protobuf", async () => {
    const response = createOtlpSuccess({
      request: requestOf("application/x-protobuf"),
      signal: "logs",
      rejected: 3,
    });
    expect(
      ProtobufLogsSerializer.deserializeResponse(new Uint8Array(await response.arrayBuffer())),
    ).toMatchObject({ partialSuccess: { rejectedLogRecords: 3 } });
  });
});
