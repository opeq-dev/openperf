import { describe, expect, it, vi } from "vite-plus/test";

import { createFakeLinearClient, createFetchMock } from "../../libs/testing";
import { exchangeLinearCode } from "./exchange-linear-code";
import type { CreateLinearClient } from "./types";

const exchange = {
  code: "code",
  redirectUri: "https://api.test/linear/callback",
  config: { LINEAR_CLIENT_ID: "client", LINEAR_CLIENT_SECRET: "secret" },
  now: new Date("2026-01-01T00:00:00.000Z"),
};

const grant = {
  access_token: "access",
  token_type: "Bearer",
  expires_in: 86_400,
  scope: "read,issues:create",
  refresh_token: "refresh",
};

describe("exchangeLinearCode", () => {
  it("should throw when Linear does not grant a token", async () => {
    const fetch = createFetchMock(Response.json({ error: "invalid_grant" }, { status: 400 }));
    await expect(
      exchangeLinearCode({ ...exchange, fetch, createClient: vi.fn<CreateLinearClient>() }),
    ).rejects.toThrow("linear did not grant access: 400");
  });

  it("should connect the Linear workspace with tokens that expire after the granted lifetime", async () => {
    await expect(
      exchangeLinearCode({
        ...exchange,
        fetch: createFetchMock(Response.json(grant)),
        createClient: () => createFakeLinearClient(),
      }),
    ).resolves.toEqual({
      externalId: "O1",
      name: "Acme",
      workspace: "acme",
      credentials: {
        accessToken: "access",
        refreshToken: "refresh",
        expiresAt: "2026-01-02T00:00:00.000Z",
      },
    });
  });
});
