import { z } from "zod";

import { repositorySummaryResponse } from "../../integrations";
import { codeCommitResponse } from "./code-commit.response";

const releaseCommitStatuses = ["ok", "no_previous", "no_ref", "no_repository"] as const;

const repositoryCommitsResponse = z
  .object({
    repository: repositorySummaryResponse,
    totalCommits: z.number().int(),
    commits: z.array(codeCommitResponse),
  })
  .meta({ id: "RepositoryCommits" });

export type RepositoryCommits = z.infer<typeof repositoryCommitsResponse>;

export const releaseCommitsResponse = z
  .object({
    status: z.enum(releaseCommitStatuses),
    base: z.object({ version: z.string(), ref: z.string().nullable() }).nullable(),
    head: z.string().nullable(),
    repositories: z.array(repositoryCommitsResponse),
  })
  .meta({ id: "ReleaseCommits" });

export type ReleaseCommits = z.infer<typeof releaseCommitsResponse>;
