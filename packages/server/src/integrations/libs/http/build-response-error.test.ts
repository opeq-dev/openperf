import { describe, expect, it } from "vite-plus/test";

import { buildResponseError } from "./build-response-error";

const build = (overrides: Partial<Parameters<typeof buildResponseError>[0]> = {}) =>
  buildResponseError({
    provider: "slack",
    status: 500,
    headers: new Headers(),
    text: "",
    permanent: false,
    ...overrides,
  });

describe("buildResponseError", () => {
  it("should read the retry delay from the Retry-After header", () => {
    expect(
      build({ status: 429, headers: new Headers({ "retry-after": "12" }), text: "rate_limited" }),
    ).toMatchObject({ kind: "rate_limited", retryAfterSeconds: 12 });
  });

  it("should wait 30 seconds when the provider gives no retry delay", () => {
    expect(build({ status: 429 }).retryAfterSeconds).toBe(30);
  });

  it("should rate limit a 429 even when the status list marks it permanent", () => {
    expect(build({ status: 429, permanent: true }).kind).toBe("rate_limited");
  });

  it.each([
    { status: 400, kind: "rejected" },
    { status: 502, kind: "retryable" },
  ])("should mark a $status response as $kind", ({ status, kind }) => {
    expect(build({ status }).kind).toBe(kind);
  });

  it("should say there was no body when the response is empty", () => {
    expect(build().message).toBe("slack responded 500: no body");
  });

  it("should cut a long body to 200 characters in the message", () => {
    expect(build({ text: "x".repeat(500) }).message).toBe(
      `slack responded 500: ${"x".repeat(200)}`,
    );
  });
});
