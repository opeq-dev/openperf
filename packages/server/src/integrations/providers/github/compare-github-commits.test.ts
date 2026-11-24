import { describe, expect, it } from "bun:test";

import { createFetchMock } from "../../libs/testing";
import { compareGithubCommits } from "./compare-github-commits";
import { GithubOctokit } from "./constants";

const buildCommit = (sha: string, date: string) => ({
  sha,
  html_url: `https://github.com/acme/web/commit/${sha}`,
  commit: {
    message: `change ${sha}`,
    author: { name: "Anna", email: "anna@acme.dev", date },
    committer: { name: "Anna", email: "anna@acme.dev", date },
  },
  author: { login: "anna", avatar_url: "https://avatars.test/anna" },
});

const compare = (...responses: [Response, ...Response[]]) => {
  const fetch = createFetchMock(...responses);

  return {
    fetch,
    result: compareGithubCommits({
      client: new GithubOctokit({ request: { fetch } }),
      repository: "acme/web",
      base: "aaa",
      head: "bbb",
    }),
  };
};

describe("compareGithubCommits", () => {
  it("should list the commits between two refs newest first", async () => {
    const { result } = compare(
      Response.json({
        total_commits: 2,
        commits: [
          buildCommit("c1", "2026-09-01T10:00:00Z"),
          buildCommit("c2", "2026-09-02T10:00:00Z"),
        ],
      }),
    );
    await expect(result).resolves.toEqual({
      totalCommits: 2,
      commits: [
        {
          sha: "c2",
          message: "change c2",
          authorName: "Anna",
          authorEmail: "anna@acme.dev",
          authorLogin: "anna",
          authorAvatarUrl: "https://avatars.test/anna",
          committedAt: "2026-09-02T10:00:00Z",
          url: "https://github.com/acme/web/commit/c2",
        },
        expect.objectContaining({ sha: "c1" }),
      ],
    });
  });

  it("should follow the pages GitHub truncated out of the comparison", async () => {
    const { fetch, result } = compare(
      Response.json({
        total_commits: 3,
        commits: [
          buildCommit("c1", "2026-09-01T10:00:00Z"),
          buildCommit("c2", "2026-09-02T10:00:00Z"),
        ],
      }),
      Response.json({ total_commits: 3, commits: [buildCommit("c3", "2026-09-03T10:00:00Z")] }),
    );
    await expect(result).resolves.toEqual({
      totalCommits: 3,
      commits: [
        expect.objectContaining({ sha: "c3" }),
        expect.objectContaining({ sha: "c2" }),
        expect.objectContaining({ sha: "c1" }),
      ],
    });
    expect(fetch.mock.calls[1]?.[0]).toBe(
      "https://api.github.com/repos/acme/web/compare/aaa...bbb?per_page=250&page=2",
    );
  });

  it("should stop following pages once GitHub returns an empty one", async () => {
    const { fetch, result } = compare(
      Response.json({ total_commits: 3, commits: [buildCommit("c1", "2026-09-01T10:00:00Z")] }),
      Response.json({ total_commits: 3, commits: [] }),
    );
    await expect(result).resolves.toMatchObject({
      totalCommits: 3,
      commits: [expect.objectContaining({ sha: "c1" })],
    });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("should return nothing when GitHub does not know one of the refs", async () => {
    await expect(
      compare(Response.json({ message: "Not Found" }, { status: 404 })).result,
    ).resolves.toBeNull();
  });

  it("should retry later when GitHub fails", async () => {
    await expect(
      compare(Response.json({ message: "Server Error" }, { status: 502 })).result,
    ).rejects.toMatchObject({ kind: "retryable" });
  });
});
