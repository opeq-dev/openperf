import { Octokit } from "@octokit/core";
import { paginateRest } from "@octokit/plugin-paginate-rest";
import { z } from "zod";

export const GithubOctokit = Octokit.plugin(paginateRest);

export type GithubClient = InstanceType<typeof GithubOctokit>;

export const GITHUB_INSTALLATION_ID_PATTERN = /^\d{1,20}$/u;

export const COMPARE_COMMITS_PER_PAGE = 250;

export const githubCredentialsSchema = z.object({
  installationId: z.string().regex(GITHUB_INSTALLATION_ID_PATTERN),
});

export type GithubCredentials = z.infer<typeof githubCredentialsSchema>;
