import { describe, expect, it } from "vite-plus/test";

import { buildOauthAuthorizeUrl } from "./build-oauth-authorize-url";

describe("buildOauthAuthorizeUrl", () => {
  it("should add provider extras without letting them override the core parameters", () => {
    const url = new URL(
      buildOauthAuthorizeUrl({
        url: "https://slack.com/oauth/v2/authorize",
        clientId: "client",
        scope: "chat:write",
        redirectUri: "https://api.openperf.test/callback",
        state: "sealed-state",
        query: { prompt: "consent", state: "forged", redirect_uri: "https://evil.test" },
      }),
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      prompt: "consent",
      client_id: "client",
      scope: "chat:write",
      redirect_uri: "https://api.openperf.test/callback",
      state: "sealed-state",
    });
  });
});
