import { describe, expect, it } from "vite-plus/test";

import { readOauthCallback } from "./read-oauth-callback";

describe("readOauthCallback", () => {
  it("should read the code and the state", () => {
    expect(readOauthCallback({ code: "code", state: "state-token" })).toEqual({
      code: "code",
      state: "state-token",
    });
  });

  it("should report a canceled authorization", () => {
    expect(readOauthCallback({ error: "access_denied", state: "state-token" })).toEqual({
      error: "access_denied",
    });
  });

  it("should report any other provider error as a provider error", () => {
    expect(readOauthCallback({ error: "invalid_scope" })).toEqual({ error: "provider_error" });
  });

  it("should report a callback without the code or the state", () => {
    expect(readOauthCallback({ state: "state-token" })).toEqual({ error: "missing_code" });
    expect(readOauthCallback({ code: "code" })).toEqual({ error: "missing_code" });
  });
});
