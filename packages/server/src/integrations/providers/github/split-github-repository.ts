import { IntegrationError } from "../../integration-error";

export const splitGithubRepository = (fullName: string) => {
  const [owner, repo, ...rest] = fullName.split("/");

  if (!owner || !repo || rest.length > 0) {
    throw new IntegrationError("rejected", `${fullName} is not a GitHub repository name`);
  }

  return { owner, repo };
};
