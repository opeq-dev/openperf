import { afterEach, describe, expect, it, vi } from "bun:test";

import { createFetchMock, createTestIntegrations } from "../../libs/testing";
import { LINEAR_REVOKE_URL } from "./constants";

const env = { LINEAR_CLIENT_ID: "client", LINEAR_CLIENT_SECRET: "secret" };

const credentials = {
  accessToken: "access",
  refreshToken: "refresh",
  expiresAt: "2999-01-01T00:00:00.000Z",
};

describe("linearIntegration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should refuse to connect a workspace when Linear does not grant access", async () => {
    const { integrations } = createTestIntegrations({
      env,
      fetch: createFetchMock(Response.json({ error: "invalid_grant" }, { status: 400 })),
    });
    const callback = integrations.connect("linear")?.callback?.({
      query: { code: "code", state: "state-token" },
      callbackUrl: "https://api.test/linear/callback",
    });

    await expect(
      callback && "complete" in callback ? callback.complete() : Promise.resolve(null),
    ).rejects.toThrow("linear did not grant access: 400");
  });

  it("should create the issue with the stored access token and report a refusal", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        errors: [{ message: "Team not found", extensions: { type: "invalid input" } }],
      }),
    );
    const { integrations, sealCredentials } = createTestIntegrations({ env });

    await expect(
      integrations.issues("linear")?.createIssue({
        credentials: sealCredentials(credentials),
        teamId: "T1",
        title: "TypeError",
        description: "Seen 12 times",
        url: "https://app.test/errors/1",
      }),
    ).rejects.toMatchObject({ kind: "rejected" });
    expect(new Headers(fetch.mock.calls[0]?.[1]?.headers).get("authorization")).toBe(
      "Bearer access",
    );
  });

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
