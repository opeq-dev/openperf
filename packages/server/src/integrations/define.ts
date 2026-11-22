import type { IntegrationProvider } from "../platform/postgres";
import type { IntegrationCredentials, IntegrationDefinition, IntegrationEnvSchema } from "./types";

export const defineIntegration = <
  TProvider extends IntegrationProvider,
  TEnv extends IntegrationEnvSchema,
  TCredentials extends IntegrationCredentials,
>(
  definition: IntegrationDefinition<TProvider, TEnv, TCredentials>,
) => definition;
