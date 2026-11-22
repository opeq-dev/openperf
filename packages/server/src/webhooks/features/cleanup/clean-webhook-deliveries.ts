import { lt } from "drizzle-orm";

import { type Database, webhookDelivery } from "../../../platform/postgres";
import { DELIVERY_RETENTION_DAYS } from "../../constants";

interface CleanWebhookDeliveriesParams {
  database: Database;
}

export const cleanWebhookDeliveries = async (params: CleanWebhookDeliveriesParams) => {
  await params.database
    .delete(webhookDelivery)
    .where(
      lt(webhookDelivery.createdAt, new Date(Date.now() - DELIVERY_RETENTION_DAYS * 86_400_000)),
    );
};
