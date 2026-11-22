import { describe, expect, it, vi } from "vite-plus/test";

import { createFetchMock } from "../../libs/testing";
import { GithubOctokit } from "./constants";
import { exchangeGithubInstallation } from "./exchange-github-installation";

const installations = {
  total_count: 1,
  installations: [{ id: 42, account: { login: "acme", type: "Organization" } }],
};

const buildParams = (installationId: string) => {
  const fetch = createFetchMock(Response.json(installations));

  return {
    fetch,
    params: {
      code: "code",
      installationId,
      requestUserToken: vi.fn<(code: string) => Promise<string>>(() => Promise.resolve("ghu_user")),
      createClient: (token: string) => new GithubOctokit({ auth: token, request: { fetch } }),
    },
  };
};

describe("exchangeGithubInstallation", () => {
  it("should connect an installation only after checking it with the user token", async () => {
    const { fetch, params } = buildParams("42");
    await expect(exchangeGithubInstallation(params)).resolves.toEqual({
      externalId: "42",
      name: "acme",
      workspace: null,
      credentials: { installationId: "42" },
    });
    expect(new Headers(fetch.mock.calls[0]?.[1]?.headers).get("authorization")).toBe(
      "token ghu_user",
    );
  });

  it("should refuse an installation that belongs to someone else", async () => {
    const { params } = buildParams("7");
    await expect(exchangeGithubInstallation(params)).rejects.toMatchObject({
      name: "IntegrationError",
      kind: "rejected",
      message: "github installation does not belong to the user",
    });
  });
});
