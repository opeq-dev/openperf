import type { CodeRepository } from "../../types";
import type { GithubClient } from "./constants";
import { toGithubIntegrationError } from "./to-github-integration-error";

interface ListGithubRepositoriesParams {
  client: GithubClient;
}

export const listGithubRepositories = async (
  params: ListGithubRepositoriesParams,
): Promise<CodeRepository[]> => {
  try {
    const repositories = await params.client.paginate("GET /installation/repositories", {
      per_page: 100,
    });

    return repositories.map((repository) => ({
      externalId: String(repository.id),
      name: repository.full_name,
      url: repository.html_url,
      defaultBranch: repository.default_branch,
    }));
  } catch (error) {
    throw toGithubIntegrationError(error);
  }
};
