import { HttpException } from "@nestjs/common";
import { IntegrationError } from "@openperf/server/integrations";
import { describe, expect, it } from "vite-plus/test";

import { toIntegrationHttpException } from "./to-integration-http-exception";

describe("toIntegrationHttpException", () => {
  it.each([
    { kind: "permanent", status: 400, code: "INTEGRATION_CREDENTIALS_REJECTED" },
    { kind: "rejected", status: 400, code: "INTEGRATION_REQUEST_REJECTED" },
    { kind: "rate_limited", status: 503, code: "INTEGRATION_RATE_LIMITED" },
    { kind: "retryable", status: 503, code: "INTEGRATION_UNAVAILABLE" },
  ] as const)("should map a $kind failure to its status and code", (row) => {
    const result = toIntegrationHttpException(new IntegrationError(row.kind, "provider said no"));
    expect(result).toBeInstanceOf(HttpException);
    expect(result).toMatchObject({
      status: row.status,
      response: { code: row.code, message: "provider said no" },
    });
  });

  it("should return an unrelated error untouched", () => {
    const error = new Error("boom");
    expect(toIntegrationHttpException(error)).toBe(error);
  });
});
