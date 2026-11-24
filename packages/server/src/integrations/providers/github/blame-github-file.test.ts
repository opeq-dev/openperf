import { describe, expect, it } from "bun:test";

import { createFetchMock } from "../../libs/testing";
import { blameGithubFile } from "./blame-github-file";
import { GithubOctokit } from "./constants";

const range = {
  startingLine: 40,
  endingLine: 45,
  commit: {
    oid: "abc",
    message: "fix(checkout): recalculate totals",
    committedDate: "2026-09-01T10:00:00Z",
    url: "https://github.com/acme/web/commit/abc",
    author: {
      name: "Anna",
      email: "anna@acme.dev",
      avatarUrl: "https://avatars.test/anna",
      user: { login: "anna" },
    },
  },
};

const blame = (response: Response) => {
  const fetch = createFetchMock(response);

  return {
    fetch,
    result: blameGithubFile({
      client: new GithubOctokit({ request: { fetch } }),
      repository: "acme/web",
      ref: "main",
      path: "src/totals.ts",
    }),
  };
};

describe("blameGithubFile", () => {
  it("should read the commit behind each range of the file", async () => {
    const { result } = blame(
      Response.json({ data: { repository: { object: { blame: { ranges: [range] } } } } }),
    );
    await expect(result).resolves.toEqual([
      {
        startingLine: 40,
        endingLine: 45,
        commit: {
          sha: "abc",
          message: "fix(checkout): recalculate totals",
          authorName: "Anna",
          authorEmail: "anna@acme.dev",
          authorLogin: "anna",
          authorAvatarUrl: "https://avatars.test/anna",
          committedAt: "2026-09-01T10:00:00Z",
          url: "https://github.com/acme/web/commit/abc",
        },
      },
    ]);
  });

  it("should return nothing when the ref does not exist", async () => {
    await expect(
      blame(Response.json({ data: { repository: { object: null } } })).result,
    ).resolves.toBeNull();
  });

  it("should return nothing when the file does not exist at the ref", async () => {
    await expect(
      blame(
        Response.json({
          data: { repository: { object: { blame: null } } },
          errors: [
            { type: "NOT_FOUND", message: "Could not resolve file for path 'src/totals.ts'." },
          ],
        }),
      ).result,
    ).resolves.toBeNull();
  });

  it("should wait when GitHub rate limits the query", async () => {
    await expect(
      blame(
        Response.json({
          data: null,
          errors: [{ type: "RATE_LIMITED", message: "API rate limit exceeded" }],
        }),
      ).result,
    ).rejects.toMatchObject({ kind: "rate_limited" });
  });

  it("should refuse a query GitHub rejects for another reason", async () => {
    await expect(
      blame(
        Response.json({
          data: null,
          errors: [{ type: "FORBIDDEN", message: "Resource not accessible by integration" }],
        }),
      ).result,
    ).rejects.toMatchObject({ kind: "rejected" });
  });

  it("should refuse a response of an unexpected shape", async () => {
    await expect(
      blame(Response.json({ data: { repository: { object: { blame: { ranges: [{}] } } } } }))
        .result,
    ).rejects.toMatchObject({
      kind: "rejected",
      message: "github returned an unexpected blame response",
    });
  });
});
