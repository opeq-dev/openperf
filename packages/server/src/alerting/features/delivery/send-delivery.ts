import { type AlertMessage, sendIntegrationAlert } from "../../../integrations";
import { sendEmail } from "../../../platform/email";
import type { Fetcher } from "../../../platform/http";
import type { DeliveryConfig } from "../../types";
import { buildAlertEmail } from "./build-alert-email";
import type { DeliveryRow } from "./find-delivery";

interface SendDeliveryParams {
  config: DeliveryConfig;
  fetch?: Fetcher | undefined;
  message: AlertMessage;
  row: DeliveryRow;
}

export const sendDelivery = async (params: SendDeliveryParams) => {
  if (params.row.delivery.channel === "email") {
    if (!params.row.user?.alertEmailEnabled) {
      return "Email alerts are turned off";
    }

    const status = await sendEmail({
      config: params.config.email,
      message: await buildAlertEmail({
        to: params.row.user.email,
        message: params.message,
        appOrigin: params.config.appOrigin,
        organizationSlug: params.row.organization.slug,
      }),
      idempotencyKey: `alert-delivery-${params.row.delivery.id}`,
      fetch: params.fetch,
    });

    return status === "skipped" ? "Email is not configured" : null;
  }

  if (!params.row.integration || params.row.integration.status === "error") {
    return "Integration is disconnected";
  }

  await sendIntegrationAlert({
    integrations: params.config.integrations,
    integration: params.row.integration,
    message: params.message,
  });

  return null;
};
