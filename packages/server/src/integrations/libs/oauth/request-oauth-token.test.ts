import { describe, expect, it, vi } from "vite-plus/test";

import type { Fetcher } from "../../types";
import { createFetchMock } from "../testing";
import { requestOauthToken } from "./request-oauth-token";

const params = {
  provider: "linear",
  url: "https://api.linear.app/oauth/token",
  clientId: "client",
  clientSecret: "s",
} as const;

describe("requestOauthToken", () => {
  it("should send the grant with the client credentials as a form", async () => {
    const fetch = createFetchMock(Response.json({ access_token: "token" }));
    const result = await requestOauthToken({
      ...params,
      fetch,
      grant: { grant_type: "authorization_code", code: "code", redirect_uri: "https://cb.test" },
    });
    expect(fetch.mock.calls[0]?.[1]?.body).toEqual(
      new URLSearchParams({
        grant_type: "authorization_code",
        code: "code",
        redirect_uri: "https://cb.test",
        client_id: "client",
        client_secret: "s",
      }),
    );
    expect(result).toMatchObject({ ok: true, body: { access_token: "token" } });
  });

  it("should hand back a null body when the reply is not json", async () => {
    await expect(
      requestOauthToken({
        ...params,
        fetch: createFetchMock(new Response("bad gateway", { status: 502 })),
        grant: { grant_type: "refresh_token", refresh_token: "refresh" },
      }),
    ).resolves.toMatchObject({ ok: false, status: 502, body: null });
  });

  it("should raise a retryable error when the provider is unreachable", async () => {
    await expect(
      requestOauthToken({
        ...params,
        fetch: vi.fn<Fetcher>(() => Promise.reject(new TypeError("fetch failed"))),
        grant: { grant_type: "refresh_token", refresh_token: "refresh" },
      }),
    ).rejects.toMatchObject({
      name: "IntegrationError",
      kind: "retryable",
      message: "linear is unreachable: fetch failed",
    });
  });
});
