import { LinearClient } from "@linear/sdk";

import { defineIntegration } from "../../define";
import { createOauthConnect } from "../../libs/connect";
import { linearEnvSchema } from "./config";
import { LINEAR_AUTHORIZE_URL, linearCredentialsSchema } from "./constants";
import { createLinearIssue } from "./create-linear-issue";
import { exchangeLinearCode } from "./exchange-linear-code";
import { listLinearTeams } from "./list-linear-teams";
import { refreshLinearCredentials } from "./refresh-linear-credentials";
import { revokeLinearToken } from "./revoke-linear-token";
import type { CreateLinearClient } from "./types";

const createLinearClient: CreateLinearClient = (accessToken) => new LinearClient({ accessToken });

export const linearIntegration = defineIntegration({
  id: "linear",
  env: linearEnvSchema,
  credentials: linearCredentialsSchema,
  setup: (context) => ({
    connect: createOauthConnect({
      vault: context,
      authorizeUrl: LINEAR_AUTHORIZE_URL,
      clientId: context.config.LINEAR_CLIENT_ID,
      scope: "read,issues:create",
      query: { response_type: "code", actor: "app", prompt: "consent" },
      exchange: (params) =>
        exchangeLinearCode({
          ...params,
          config: context.config,
          fetch: context.fetch,
          createClient: createLinearClient,
          now: context.now(),
        }),
    }),
    revoke: async (sealed) =>
      revokeLinearToken({ credentials: context.open(sealed), fetch: context.fetch }),
    issues: {
      refreshCredentials: async (sealed) => {
        const refreshed = await refreshLinearCredentials({
          credentials: context.open(sealed),
          config: context.config,
          fetch: context.fetch,
          now: context.now(),
        });

        return refreshed && context.seal(refreshed);
      },
      listTeams: async (sealed) =>
        listLinearTeams({ credentials: context.open(sealed), createClient: createLinearClient }),
      createIssue: async (params) =>
        createLinearIssue({
          ...params,
          credentials: context.open(params.credentials),
          createClient: createLinearClient,
        }),
    },
  }),
});
