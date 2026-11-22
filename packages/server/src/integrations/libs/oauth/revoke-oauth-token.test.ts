import { describe, expect, it } from "vite-plus/test";

import { createFetchMock } from "../testing";
import { revokeOauthToken } from "./revoke-oauth-token";

const url = "https://api.linear.app/oauth/revoke";

describe("revokeOauthToken", () => {
  it("should post the token to revoke", async () => {
    const fetch = createFetchMock(new Response(null, { status: 200 }));
    await revokeOauthToken({ fetch, url, token: "token", provider: "linear" });
    expect(fetch.mock.calls[0]?.[1]?.body).toEqual(new URLSearchParams({ token: "token" }));
  });

  it("should fail when the provider refuses the revocation", async () => {
    const fetch = createFetchMock(new Response(null, { status: 400 }));
    await expect(
      revokeOauthToken({ fetch, url, token: "token", provider: "linear" }),
    ).rejects.toMatchObject({ name: "IntegrationError", kind: "rejected" });
  });
});
