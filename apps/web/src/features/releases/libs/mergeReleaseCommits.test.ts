import { describe, expect, it } from "vite-plus/test";

import type { CodeCommit, RepositoryCommits } from "@/libs/api";

import { mergeReleaseCommits } from "./mergeReleaseCommits";

const buildCommit = (sha: string, committedAt: null | string): CodeCommit => ({
  sha,
  message: sha,
  authorName: null,
  authorEmail: null,
  authorLogin: null,
  authorAvatarUrl: null,
  committedAt,
  url: `https://github.com/acme/web/commit/${sha}`,
});

const buildRepository = (
  name: string,
  commits: Pick<RepositoryCommits, "commits" | "totalCommits">,
): RepositoryCommits => ({
  repository: {
    id: name,
    integrationId: "i1",
    provider: "github",
    name,
    url: `https://github.com/${name}`,
    defaultBranch: "main",
  },
  ...commits,
});

describe("mergeReleaseCommits", () => {
  it("should list the commits of every repository newest first", () => {
    const merged = mergeReleaseCommits([
      buildRepository("acme/web", {
        commits: [buildCommit("w2", "2026-09-03T00:00:00Z")],
        totalCommits: 1,
      }),
      buildRepository("acme/api", {
        commits: [
          buildCommit("a2", "2026-09-04T00:00:00Z"),
          buildCommit("a1", "2026-09-01T00:00:00Z"),
        ],
        totalCommits: 2,
      }),
    ]);
    expect(merged.commits.map((commit) => commit.sha)).toEqual(["a2", "w2", "a1"]);
  });

  it("should count the commits GitHub left out of the comparison", () => {
    expect(
      mergeReleaseCommits([
        buildRepository("acme/web", {
          commits: [buildCommit("w1", "2026-09-01T00:00:00Z")],
          totalCommits: 300,
        }),
      ]).total,
    ).toBe(300);
  });

  it("should sort the commits without a date last", () => {
    expect(
      mergeReleaseCommits([
        buildRepository("acme/web", {
          commits: [buildCommit("w1", null), buildCommit("w2", "2026-09-02T00:00:00Z")],
          totalCommits: 2,
        }),
        buildRepository("acme/api", {
          commits: [buildCommit("a1", "2026-09-01T00:00:00Z")],
          totalCommits: 1,
        }),
      ]).commits.map((commit) => commit.sha),
    ).toEqual(["w2", "a1", "w1"]);
  });

  it("should keep one commit per sha", () => {
    expect(
      mergeReleaseCommits([
        buildRepository("acme/web", {
          commits: [buildCommit("w1", "2026-09-01T00:00:00Z")],
          totalCommits: 1,
        }),
        buildRepository("acme/api", {
          commits: [buildCommit("w1", "2026-09-01T00:00:00Z")],
          totalCommits: 1,
        }),
      ]).commits,
    ).toHaveLength(1);
  });
});
