import {
  codeProviders,
  integrationCapabilities,
  integrationProviders,
  issueProviders,
} from "../platform/postgres";
import type { IntegrationsEnv } from "./config";
import { pickAllOrNone } from "./libs/env/pick-all-or-none";
import { createCredentialVault } from "./libs/runtime";
import { integrationDefinitions } from "./registry";
import type { AnyIntegrationDefinition, Fetcher, Integrations } from "./types";

interface CreateIntegrationsParams {
  env: IntegrationsEnv;
  fetch?: Fetcher;
}

export const createIntegrations = (params: CreateIntegrationsParams): Integrations => {
  const runtimes = new Map(
    integrationProviders.map((provider) => {
      const definition: AnyIntegrationDefinition = integrationDefinitions[provider];
      const config = pickAllOrNone(
        definition.env.parse(params.env),
        definition.env.keyof().options,
      );
      const setup =
        config && params.env.INTEGRATIONS_ENCRYPTION_KEY
          ? definition.setup({
              config,
              fetch: params.fetch ?? ((url, init) => fetch(url, init)),
              now: () => new Date(),
              ...createCredentialVault({
                key: params.env.INTEGRATIONS_ENCRYPTION_KEY,
                schema: definition.credentials,
              }),
            })
          : null;
      const issueProvider = issueProviders.find((candidate) => candidate === provider);
      const codeProvider = codeProviders.find((candidate) => candidate === provider);

      return [
        provider,
        setup && {
          connect: { callback: null, ...setup.connect, revoke: setup.revoke ?? null },
          inbound: setup.inbound ?? null,
          alerts: setup.alerts ?? null,
          issues:
            setup.issues && issueProvider ? { ...setup.issues, provider: issueProvider } : null,
          code: setup.code && codeProvider ? { ...setup.code, provider: codeProvider } : null,
        },
      ] as const;
    }),
  );

  return {
    providers: integrationProviders.map((provider) => ({
      provider,
      connect: runtimes.get(provider)?.connect.kind ?? null,
      capabilities: integrationCapabilities.filter((capability) =>
        Boolean(runtimes.get(provider)?.[capability]),
      ),
    })),
    connect: (provider) => runtimes.get(provider)?.connect ?? null,
    inbound: (provider) => runtimes.get(provider)?.inbound ?? null,
    alerts: (provider) => runtimes.get(provider)?.alerts ?? null,
    issues: (provider) => runtimes.get(provider)?.issues ?? null,
    code: (provider) => runtimes.get(provider)?.code ?? null,
  };
};
