import { describe, expect, it } from "vite-plus/test";

import { createFetchMock } from "../../libs/testing";
import { GithubOctokit } from "./constants";
import { listGithubRepositories } from "./list-github-repositories";

const buildRepository = (id: number, name: string) => ({
  id,
  full_name: `acme/${name}`,
  html_url: `https://github.com/acme/${name}`,
  default_branch: "main",
});

describe("listGithubRepositories", () => {
  it("should read every page of the installation repositories", async () => {
    const fetch = createFetchMock(
      Response.json(
        { total_count: 2, repositories: [buildRepository(1, "web")] },
        {
          headers: {
            link: '<https://api.github.com/installation/repositories?per_page=100&page=2>; rel="next"',
          },
        },
      ),
      Response.json({ total_count: 2, repositories: [buildRepository(2, "api")] }),
    );
    const repositories = await listGithubRepositories({
      client: new GithubOctokit({ request: { fetch } }),
    });
    expect(repositories.map((repository) => repository.name)).toEqual(["acme/web", "acme/api"]);
  });
});
