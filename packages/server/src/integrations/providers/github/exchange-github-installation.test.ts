import { describe, expect, it } from "bun:test";

import { createFetchRouter } from "../../libs/testing";
import { GithubOctokit } from "./constants";
import { exchangeGithubInstallation } from "./exchange-github-installation";

interface BuildParams {
  admin: boolean[];
  installationId?: string;
  installed: number;
}

const exchange = (row: BuildParams) => {
  const fetch = createFetchRouter({
    "GET /user/installations": () =>
      Response.json({
        total_count: 1,
        installations: [{ id: 42, account: { login: "acme", type: "Organization" } }],
      }),
    "GET /user/installations/42/repositories": () =>
      Response.json({
        total_count: row.admin.length,
        repositories: row.admin.map((admin, id) => ({ id, permissions: { admin } })),
      }),
    "GET /installation/repositories": () =>
      Response.json({ total_count: row.installed, repositories: [] }),
  });

  return {
    fetch,
    result: exchangeGithubInstallation({
      code: "code",
      installationId: row.installationId ?? "42",
      requestUserToken: () => Promise.resolve("ghu_user"),
      createUserClient: (token) => new GithubOctokit({ auth: token, request: { fetch } }),
      createInstallationClient: () =>
        Promise.resolve(new GithubOctokit({ auth: "ghs_installation", request: { fetch } })),
    }),
  };
};

describe("exchangeGithubInstallation", () => {
  it("should connect an installation whose every repository the user administers", async () => {
    const { fetch, result } = exchange({ admin: [true, true], installed: 2 });
    await expect(result).resolves.toEqual({
      externalId: "42",
      name: "acme",
      workspace: null,
      credentials: { installationId: "42" },
    });
    expect(
      fetch.mock.calls.map(([, init]) => new Headers(init.headers).get("authorization")),
    ).toEqual(["token ghu_user", "token ghu_user", "token ghs_installation"]);
  });

  it.each([
    { name: "the user cannot see", admin: [true], installed: 1, installationId: "7" },
    { name: "has a repository the user only reads", admin: [true, false], installed: 2 },
    { name: "has repositories hidden from the user", admin: [true], installed: 2 },
    { name: "has no repositories", admin: [], installed: 0 },
  ])("should refuse an installation that $name", async (row) => {
    await expect(
      exchange({
        admin: [...row.admin],
        installed: row.installed,
        ...("installationId" in row && row.installationId !== undefined
          ? { installationId: row.installationId }
          : {}),
      }).result,
    ).resolves.toEqual({ error: "installation_forbidden" });
  });
});
