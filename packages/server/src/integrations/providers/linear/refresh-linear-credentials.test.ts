import { describe, expect, it } from "vite-plus/test";

import { createFetchMock } from "../../libs/testing";
import { refreshLinearCredentials } from "./refresh-linear-credentials";

const config = { LINEAR_CLIENT_ID: "client", LINEAR_CLIENT_SECRET: "secret" };

const now = new Date("2026-01-01T00:00:00.000Z");

const credentials = {
  accessToken: "access",
  refreshToken: "refresh",
  expiresAt: "2026-01-01T00:00:30.000Z",
};

const refreshedGrant = {
  access_token: "new-access",
  token_type: "Bearer",
  expires_in: 86_400,
  scope: "read,issues:create",
  refresh_token: "new-refresh",
};

describe("refreshLinearCredentials", () => {
  it("should keep the credentials without calling Linear while the token is fresh", async () => {
    const fetch = createFetchMock(Response.json(refreshedGrant));
    await expect(
      refreshLinearCredentials({
        credentials: { ...credentials, expiresAt: "2026-01-01T01:00:00.000Z" },
        config,
        fetch,
        now,
      }),
    ).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("should trade the refresh token for new credentials when the token is about to expire", async () => {
    const fetch = createFetchMock(Response.json(refreshedGrant));
    await expect(refreshLinearCredentials({ credentials, config, fetch, now })).resolves.toEqual({
      accessToken: "new-access",
      refreshToken: "new-refresh",
      expiresAt: "2026-01-02T00:00:00.000Z",
    });
  });

  it("should mark the integration permanent when Linear rejects the refresh token", async () => {
    const fetch = createFetchMock(Response.json({ error: "invalid_grant" }, { status: 400 }));
    await expect(
      refreshLinearCredentials({ credentials, config, fetch, now }),
    ).rejects.toMatchObject({ kind: "permanent", message: "linear rejected the refresh token" });
  });

  it("should retry later when Linear fails to refresh the token", async () => {
    const fetch = createFetchMock(new Response("oops", { status: 503 }));
    await expect(
      refreshLinearCredentials({ credentials, config, fetch, now }),
    ).rejects.toMatchObject({ kind: "retryable" });
  });
});
