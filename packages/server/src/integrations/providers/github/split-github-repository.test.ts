import { describe, expect, it } from "bun:test";

import { splitGithubRepository } from "./split-github-repository";

describe("splitGithubRepository", () => {
  it.each(["acme", "acme/", "/web", "acme/web/extra"])(
    "should refuse %p as a repository name",
    (fullName) => {
      expect(() => splitGithubRepository(fullName)).toThrow(
        `${fullName} is not a GitHub repository name`,
      );
    },
  );
});
