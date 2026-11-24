import { describe, expect, it } from "bun:test";

import {
  createFetchRouter,
  createTestIntegrations,
  generateTestPrivateKey,
} from "../../libs/testing";
import type { Fetcher } from "../../types";

const createGithub = (fetch: Fetcher) =>
  createTestIntegrations({
    env: {
      GITHUB_APP_ID: "1",
      GITHUB_APP_SLUG: "openperf",
      GITHUB_APP_PRIVATE_KEY: generateTestPrivateKey(),
      GITHUB_CLIENT_ID: "client",
      GITHUB_CLIENT_SECRET: "secret",
    },
    fetch,
  });

const installationToken = () =>
  Response.json(
    {
      token: "ghs_installation",
      expires_at: "2099-01-01T00:00:00Z",
      permissions: { contents: "read" },
      repository_selection: "all",
    },
    { status: 201 },
  );

const listRepositories = (fetch: Fetcher) => {
  const { integrations, sealCredentials } = createGithub(fetch);
  return integrations.code("github")?.listRepositories(sealCredentials({ installationId: "42" }));
};

describe("githubIntegration", () => {
  it("should call GitHub with a token issued for the installation", async () => {
    const fetch = createFetchRouter({
      "POST /app/installations/42/access_tokens": installationToken,
      "GET /installation/repositories": () => Response.json({ total_count: 0, repositories: [] }),
    });
    await listRepositories(fetch);
    expect(
      fetch.mock.calls.map(([, init]) => new Headers(init?.headers).get("authorization")),
    ).toEqual([expect.stringMatching(/^bearer \S+$/u), "token ghs_installation"]);
  });

  it("should flag the integration when the installation is gone", async () => {
    await expect(
      listRepositories(
        createFetchRouter({
          "POST /app/installations/42/access_tokens": () =>
            Response.json({ message: "Not Found" }, { status: 404 }),
        }),
      ),
    ).rejects.toMatchObject({ kind: "permanent" });
  });

  it("should seal the installation when a callback completes", async () => {
    const { integrations, openCredentials } = createGithub(
      createFetchRouter({
        "POST /login/oauth/access_token": () =>
          Response.json({ access_token: "ghu_user", token_type: "bearer", scope: "" }),
        "GET /user/installations": () =>
          Response.json({
            total_count: 1,
            installations: [{ id: 42, account: { login: "acme", type: "Organization" } }],
          }),
        "GET /user/installations/42/repositories": () =>
          Response.json({
            total_count: 1,
            repositories: [{ id: 1, permissions: { admin: true } }],
          }),
        "POST /app/installations/42/access_tokens": installationToken,
        "GET /installation/repositories": () => Response.json({ total_count: 1, repositories: [] }),
      }),
    );
    const callback = integrations.connect("github")?.callback?.({
      callbackUrl: "https://openperf.test/callback",
      query: { code: "code", state: "state", installation_id: "42" },
    });
    const channel = callback && "complete" in callback ? await callback.complete() : undefined;
    expect(channel).toMatchObject({ externalId: "42", name: "acme" });
    expect(
      openCredentials(channel && "credentials" in channel ? channel.credentials : undefined),
    ).toEqual({ installationId: "42" });
  });

  it("should pass a callback error through", () => {
    const { integrations } = createGithub(createFetchRouter({}));
    expect(
      integrations.connect("github")?.callback?.({
        callbackUrl: "https://openperf.test/callback",
        query: { error: "access_denied" },
      }),
    ).toEqual({ error: "access_denied" });
  });

  it("should send the user to install the GitHub app with the state", () => {
    const { integrations } = createGithub(createFetchRouter({}));
    expect(
      integrations.connect("github")?.start({
        state: "state-token",
        callbackUrl: "https://openperf.test/callback",
      }),
    ).toBe("https://github.com/apps/openperf/installations/new?state=state-token");
  });

  it("should blame files and compare commits with the installation client", async () => {
    const { integrations, sealCredentials } = createGithub(
      createFetchRouter({
        "POST /app/installations/42/access_tokens": installationToken,
        "POST /graphql": () => Response.json({ data: { repository: { object: null } } }),
        "GET /repos/acme/web/compare/aaa...bbb": () =>
          Response.json({ message: "Not Found" }, { status: 404 }),
      }),
    );
    const code = integrations.code("github");
    const credentials = sealCredentials({ installationId: "42" });

    expect(
      await code?.blameFile({ credentials, repository: "acme/web", ref: "main", path: "a.ts" }),
    ).toBeNull();
    expect(
      await code?.compareCommits({ credentials, repository: "acme/web", base: "aaa", head: "bbb" }),
    ).toBeNull();
  });
});
