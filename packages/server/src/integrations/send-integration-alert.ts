import type { IntegrationProvider } from "../platform/postgres";
import { IntegrationError } from "./integration-error";
import type { AlertMessage, Integrations } from "./types";

interface SendIntegrationAlertParams {
  integration: { credentials: string; provider: IntegrationProvider };
  integrations: Integrations;
  message: AlertMessage;
}

export const sendIntegrationAlert = async (params: SendIntegrationAlertParams) => {
  const alerts = params.integrations.alerts(params.integration.provider);

  if (!alerts) {
    throw new IntegrationError("rejected", `${params.integration.provider} is not configured`);
  }

  await alerts.send({ credentials: params.integration.credentials, message: params.message });
};
