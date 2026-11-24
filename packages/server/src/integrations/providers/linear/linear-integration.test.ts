import { describe, expect, it } from "bun:test";

import { createFetchMock, createTestIntegrations } from "../../libs/testing";
import { LINEAR_REVOKE_URL } from "./constants";

describe("linearIntegration", () => {
  it("should seal the credentials it refreshes", async () => {
    const { integrations, openCredentials, sealCredentials } = createTestIntegrations({
      env: { LINEAR_CLIENT_ID: "client", LINEAR_CLIENT_SECRET: "secret" },
      fetch: createFetchMock(
        Response.json({
          access_token: "new-access",
          refresh_token: "new-refresh",
          expires_in: 3600,
        }),
      ),
    });
    const sealed = await integrations.issues("linear")?.refreshCredentials(
      sealCredentials({
        accessToken: "access",
        refreshToken: "refresh",
        expiresAt: "2000-01-01T00:00:00.000Z",
      }),
    );
    expect(openCredentials(sealed)).toMatchObject({
      accessToken: "new-access",
      refreshToken: "new-refresh",
    });
  });
  it("should revoke the access token of a disconnected integration", async () => {
    const fetch = createFetchMock(new Response(null, { status: 200 }));
    const { integrations, sealCredentials } = createTestIntegrations({
      env: { LINEAR_CLIENT_ID: "client", LINEAR_CLIENT_SECRET: "secret" },
      fetch,
    });

    await integrations.connect("linear")?.revoke?.(
      sealCredentials({
        accessToken: "access",
        refreshToken: "refresh",
        expiresAt: "2000-01-01T00:00:00.000Z",
      }),
    );

    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe(LINEAR_REVOKE_URL);
    expect(init?.body).toEqual(new URLSearchParams({ token: "access" }));
  });
});
