import { randomBytes } from "node:crypto";

import { openSecret, sealSecret } from "../../../platform/secrets";
import type { IntegrationsEnv } from "../../config";
import { createIntegrations } from "../../create-integrations";
import type { Fetcher } from "../../types";

interface CreateTestIntegrationsParams {
  env: Omit<IntegrationsEnv, "INTEGRATIONS_ENCRYPTION_KEY">;
  fetch?: Fetcher;
}

export const createTestIntegrations = ({ env, fetch }: CreateTestIntegrationsParams) => {
  const key = randomBytes(32).toString("base64");

  return {
    integrations: createIntegrations({
      env: { ...env, INTEGRATIONS_ENCRYPTION_KEY: key },
      ...(fetch ? { fetch } : {}),
    }),
    openCredentials: (sealed?: null | string) => openSecret({ key, sealed: sealed ?? "" }),
    sealCredentials: (value: unknown) => sealSecret({ key, value }),
  };
};
