import {
  AuthenticationLinearError,
  ForbiddenLinearError,
  InternalLinearError,
  InvalidInputLinearError,
  LinearErrorType,
  NetworkLinearError,
  RatelimitedLinearError,
} from "@linear/sdk";
import { describe, expect, it } from "vite-plus/test";

import { toLinearIntegrationError } from "./to-linear-integration-error";

describe("toLinearIntegrationError", () => {
  it.each([
    { error: new AuthenticationLinearError(), kind: "permanent" },
    { error: new ForbiddenLinearError(), kind: "rejected" },
    { error: new InvalidInputLinearError(), kind: "rejected" },
    { error: new NetworkLinearError(), kind: "retryable" },
    { error: new InternalLinearError(), kind: "retryable" },
  ])("should mark a $error.type error as $kind", ({ error, kind }) => {
    expect(toLinearIntegrationError(error)).toMatchObject({ kind });
  });

  it("should wait as long as Linear asks after a rate limit", () => {
    expect(
      toLinearIntegrationError(Object.assign(new RatelimitedLinearError(), { retryAfter: 12 })),
    ).toMatchObject({ kind: "rate_limited", retryAfterSeconds: 12 });
  });

  it("should wait 30 seconds after a rate limit without a delay", () => {
    expect(toLinearIntegrationError(new RatelimitedLinearError())).toMatchObject({
      kind: "rate_limited",
      retryAfterSeconds: 30,
    });
  });

  it("should name the first Linear error in the message", () => {
    expect(
      toLinearIntegrationError(
        new InvalidInputLinearError(undefined, [
          {
            message: "Team not found",
            type: LinearErrorType.InvalidInput,
            userError: true,
            path: ["issueCreate"],
          },
        ]),
      ),
    ).toMatchObject({ message: "linear responded InvalidInput: Team not found" });
  });

  it("should keep errors that do not come from Linear", () => {
    const error = new Error("boom");
    expect(toLinearIntegrationError(error)).toBe(error);
  });
});
