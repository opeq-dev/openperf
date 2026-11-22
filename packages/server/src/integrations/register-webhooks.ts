import { integrationProviders } from "../platform/postgres";
import { getIntegrationUrl } from "./get-integration-url";
import type { Integrations } from "./types";

interface RegisterWebhooksParams {
  apiOrigin: string;
  integrations: Pick<Integrations, "inbound">;
}

export const registerWebhooks = async ({ apiOrigin, integrations }: RegisterWebhooksParams) => {
  await Promise.all(
    integrationProviders.flatMap((provider) => {
      const inbound = integrations.inbound(provider);
      return inbound
        ? [inbound.register(getIntegrationUrl({ apiOrigin, path: `${provider}/webhook` }))]
        : [];
    }),
  );
};
