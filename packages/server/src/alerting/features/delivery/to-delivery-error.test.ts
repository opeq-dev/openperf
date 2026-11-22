import { describe, expect, it } from "vite-plus/test";

import { DEFAULT_RETRY_AFTER_SECONDS, IntegrationError } from "../../../integrations";
import { EmailDeliveryError } from "../../../platform/email";
import { toDeliveryError } from "./to-delivery-error";

describe("toDeliveryError", () => {
  it("should pass an integration error through unchanged", () => {
    const error = new IntegrationError("permanent", "slack responded 404: no_service");
    expect(toDeliveryError(error)).toBe(error);
  });

  it.each([
    { status: 429, kind: "rate_limited" },
    { status: 503, kind: "retryable" },
    { status: 422, kind: "rejected" },
  ])("should treat a $status from Resend as $kind", ({ status, kind }) => {
    expect(toDeliveryError(new EmailDeliveryError(status, "x"))).toMatchObject({
      kind,
      message: `Resend rejected the email: ${status} x`,
    });
  });

  it("should wait the default delay after Resend rate limits", () => {
    expect(toDeliveryError(new EmailDeliveryError(429, "x")).retryAfterSeconds).toBe(
      DEFAULT_RETRY_AFTER_SECONDS,
    );
  });

  it("should retry an unknown error with its message", () => {
    expect(toDeliveryError(new Error("socket hang up"))).toMatchObject({
      kind: "retryable",
      message: "socket hang up",
    });
  });

  it("should retry a thrown value that is not an error", () => {
    expect(toDeliveryError("timeout")).toMatchObject({ kind: "retryable", message: "timeout" });
  });
});
