import type { PgBoss } from "pg-boss";

import type { Fetcher } from "../../../platform/http";
import type { Database } from "../../../platform/postgres";
import type { DeliveryConfig } from "../../types";
import { buildAlertMessage } from "./build-alert-message";
import { findDelivery } from "./find-delivery";
import { sendDelivery } from "./send-delivery";
import { settleDelivery } from "./settle-delivery";
import { toDeliveryError } from "./to-delivery-error";
import type { DeliveryOutcome } from "./types";

interface DeliverNotificationParams {
  boss: PgBoss;
  config: DeliveryConfig;
  database: Database;
  deliveryId: string;
  fetch?: Fetcher;
}

export const deliverNotification = async (params: DeliverNotificationParams) => {
  const row = await findDelivery(params.database, params.deliveryId);

  if (!row || row.delivery.status !== "pending") {
    return;
  }

  const outcome = await sendDelivery({
    row,
    message: buildAlertMessage({
      type: row.event.type,
      snapshot: row.event.snapshot,
      ruleId: row.event.ruleId,
      appOrigin: params.config.appOrigin,
      organizationSlug: row.organization.slug,
    }),
    config: params.config,
    fetch: params.fetch,
  }).then(
    (skipped): DeliveryOutcome => ({ skipped, error: null }),
    (error: unknown): DeliveryOutcome => ({ skipped: null, error: toDeliveryError(error) }),
  );

  await settleDelivery({ boss: params.boss, database: params.database, outcome, row });
};
