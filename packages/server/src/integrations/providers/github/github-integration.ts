import { createAppAuth } from "@octokit/auth-app";

import { defineIntegration } from "../../define";
import { sealChannel } from "../../libs/runtime";
import { blameGithubFile } from "./blame-github-file";
import { buildGithubFileUrl } from "./build-github-file-url";
import { compareGithubCommits } from "./compare-github-commits";
import { githubEnvSchema } from "./config";
import { githubCredentialsSchema, GithubOctokit } from "./constants";
import { exchangeGithubInstallation } from "./exchange-github-installation";
import { listGithubRepositories } from "./list-github-repositories";
import { readGithubCallback } from "./read-github-callback";

export const githubIntegration = defineIntegration({
  id: "github",
  env: githubEnvSchema,
  credentials: githubCredentialsSchema,
  setup: (context) => {
    const auth = createAppAuth({
      appId: context.config.GITHUB_APP_ID,
      privateKey: context.config.GITHUB_APP_PRIVATE_KEY,
      clientId: context.config.GITHUB_CLIENT_ID,
      clientSecret: context.config.GITHUB_CLIENT_SECRET,
      request: new GithubOctokit({ request: { fetch: context.fetch } }).request,
    });

    const createInstallationClient = (installationId: string) =>
      auth({
        type: "installation",
        installationId: Number(installationId),
        factory: (options) =>
          new GithubOctokit({
            authStrategy: createAppAuth,
            auth: options,
            request: { fetch: context.fetch },
          }),
      });

    const openClient = (sealed: string) =>
      createInstallationClient(context.open(sealed).installationId);

    return {
      connect: {
        kind: "app-install",
        start: (params) => {
          const url = new URL(
            `https://github.com/apps/${context.config.GITHUB_APP_SLUG}/installations/new`,
          );

          url.searchParams.set("state", params.state);
          return url.href;
        },
        callback: (params) => {
          const callback = readGithubCallback(params.query);

          return "error" in callback
            ? callback
            : {
                state: callback.state,
                complete: async () => {
                  const channel = await exchangeGithubInstallation({
                    ...callback,
                    createInstallationClient,
                    requestUserToken: async (code) =>
                      (await auth({ type: "oauth-user", code })).token,
                    createUserClient: (token) =>
                      new GithubOctokit({ auth: token, request: { fetch: context.fetch } }),
                  });

                  return "error" in channel ? channel : sealChannel(channel, context);
                },
              };
        },
      },
      code: {
        buildFileUrl: buildGithubFileUrl,
        listRepositories: async (credentials) =>
          listGithubRepositories({ client: await openClient(credentials) }),
        blameFile: async (params) =>
          blameGithubFile({ ...params, client: await openClient(params.credentials) }),
        compareCommits: async (params) =>
          compareGithubCommits({ ...params, client: await openClient(params.credentials) }),
      },
    };
  },
});
