import { describe, expect, it } from "vite-plus/test";

import { getOtlpEncoding } from "./get-otlp-encoding";

describe("getOtlpEncoding", () => {
  it.each([
    { contentType: "application/json", expected: "json" },
    { contentType: "Application/JSON; charset=utf-8", expected: "json" },
    { contentType: "application/x-protobuf", expected: "protobuf" },
    { contentType: " application/protobuf ", expected: "protobuf" },
  ])("should read $contentType as $expected", ({ contentType, expected }) => {
    expect(getOtlpEncoding(contentType)).toBe(expected);
  });

  it.each(["", "text/plain", "application/grpc"])(
    "should reject the %s content type",
    (contentType) => {
      expect(getOtlpEncoding(contentType)).toBeNull();
    },
  );
});
