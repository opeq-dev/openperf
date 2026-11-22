import type { CodeCommit, RepositoryCommits } from "@/libs/api";

const toCommittedAt = (commit: CodeCommit) => {
  const parsed = Date.parse(commit.committedAt ?? "");
  return Number.isNaN(parsed) ? Number.NEGATIVE_INFINITY : parsed;
};

export const mergeReleaseCommits = (repositories: RepositoryCommits[]) => ({
  commits: [
    ...new Map(
      repositories
        .flatMap((repository) => repository.commits)
        .map((commit) => [commit.sha, commit] as const),
    ).values(),
  ].toSorted((left, right) => toCommittedAt(right) - toCommittedAt(left)),
  total: repositories.reduce((sum, repository) => sum + repository.totalCommits, 0),
});
