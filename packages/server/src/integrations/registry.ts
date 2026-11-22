import type { IntegrationProvider } from "../platform/postgres";
import { discordIntegration } from "./providers/discord";
import { githubIntegration } from "./providers/github";
import { linearIntegration } from "./providers/linear";
import { slackIntegration } from "./providers/slack";
import { telegramIntegration } from "./providers/telegram";
import type { IntegrationCredentials, IntegrationDefinition, IntegrationEnvSchema } from "./types";

export const integrationDefinitions = {
  slack: slackIntegration,
  discord: discordIntegration,
  telegram: telegramIntegration,
  linear: linearIntegration,
  github: githubIntegration,
} satisfies {
  [TProvider in IntegrationProvider]: IntegrationDefinition<
    TProvider,
    IntegrationEnvSchema,
    IntegrationCredentials
  >;
};
