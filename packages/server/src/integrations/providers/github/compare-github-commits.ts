import { RequestError } from "@octokit/request-error";

import type { CodeCommit, CommitComparison } from "../../types";
import { COMPARE_COMMITS_PER_PAGE, type GithubClient } from "./constants";
import { splitGithubRepository } from "./split-github-repository";
import { toGithubIntegrationError } from "./to-github-integration-error";

interface CompareGithubCommitsParams {
  base: string;
  client: GithubClient;
  head: string;
  repository: string;
}

interface RequestPageParams {
  base: string;
  client: GithubClient;
  head: string;
  page: number;
  repository: string;
}

const requestComparePage = (params: RequestPageParams) =>
  params.client.request("GET /repos/{owner}/{repo}/compare/{basehead}", {
    ...splitGithubRepository(params.repository),
    basehead: `${params.base}...${params.head}`,
    per_page: COMPARE_COMMITS_PER_PAGE,
    page: params.page,
  });

type CompareCommit = Awaited<ReturnType<typeof requestComparePage>>["data"]["commits"][number];

const toCommit = (item: CompareCommit): CodeCommit => ({
  sha: item.sha,
  message: item.commit.message,
  authorName: item.commit.author?.name ?? null,
  authorEmail: item.commit.author?.email ?? null,
  authorLogin: item.author?.login ?? null,
  authorAvatarUrl: item.author?.avatar_url ?? null,
  committedAt: item.commit.committer?.date ?? item.commit.author?.date ?? null,
  url: item.html_url,
});

export const compareGithubCommits = async (
  params: CompareGithubCommitsParams,
): Promise<CommitComparison | null> => {
  const requestPage = async (page: number) => {
    try {
      return await requestComparePage({ ...params, page });
    } catch (error) {
      if (error instanceof RequestError && error.status === 404) {
        return null;
      }

      throw toGithubIntegrationError(error);
    }
  };

  const first = await requestPage(1);

  if (!first) {
    return null;
  }

  const commits = [...first.data.commits];

  for (let page = 2; commits.length < first.data.total_commits; page += 1) {
    const next = await requestPage(page);

    if (!next || next.data.commits.length === 0) {
      break;
    }

    commits.push(...next.data.commits);
  }

  return {
    totalCommits: first.data.total_commits,
    commits: commits.map((item) => toCommit(item)).toReversed(),
  };
};
