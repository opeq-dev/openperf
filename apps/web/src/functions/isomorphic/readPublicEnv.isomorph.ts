import { createIsomorphicFn } from "@tanstack/react-start";

import { webEnvSchema } from "@/env";
import { type PublicEnv, readGlobalPublicEnv } from "@/libs/public-env";

const toPublicEnv = (source: Record<string, string | undefined>): PublicEnv => {
  const env = webEnvSchema.parse(source);

  return {
    apiOrigin: env.API_ORIGIN,
    appOrigin: env.APP_DASHBOARD_ORIGIN,
    ingestOrigin: env.INGEST_ORIGIN,
    mcpOrigin: env.MCP_ORIGIN,
  };
};

export const readPublicEnv = createIsomorphicFn()
  .server(() => toPublicEnv(process.env))
  .client(() => readGlobalPublicEnv() ?? toPublicEnv({}));
