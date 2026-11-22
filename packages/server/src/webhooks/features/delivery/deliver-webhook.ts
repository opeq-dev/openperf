import { lookup as lookupHost } from "node:dns/promises";

import { eq } from "drizzle-orm";

import { type Database, webhook, webhookDelivery } from "../../../platform/postgres";
import type { LookupHost } from "../../libs/address";
import { openWebhookSecret } from "../../libs/secret";
import { recordWebhookAttempt } from "./record-webhook-attempt";
import { sendWebhookRequest } from "./send-webhook-request";
import type { WebhookFetcher } from "./types";

interface DeliverWebhookParams {
  database: Database;
  deliveryId: string;
  encryptionKey: string;
  fetch?: WebhookFetcher;
  lookup?: LookupHost;
}

export const deliverWebhook = async (params: DeliverWebhookParams) => {
  const now = new Date();

  const [row] = await params.database
    .select({ delivery: webhookDelivery, webhook })
    .from(webhookDelivery)
    .innerJoin(webhook, eq(webhook.id, webhookDelivery.webhookId))
    .where(eq(webhookDelivery.id, params.deliveryId))
    .limit(1);

  if (!row || row.delivery.status !== "pending") {
    return;
  }

  if (!row.webhook.enabled && row.delivery.eventType !== "webhook.test") {
    await params.database
      .update(webhookDelivery)
      .set({ status: "failed", error: "The webhook is disabled" })
      .where(eq(webhookDelivery.id, row.delivery.id));

    return;
  }

  const attempt = await sendWebhookRequest({
    url: row.webhook.url,
    secret: openWebhookSecret({ key: params.encryptionKey, sealed: row.webhook.secret }),
    payload: row.delivery.payload,
    fetch: params.fetch ?? fetch,
    lookup: params.lookup ?? lookupHost,
    now,
  });

  const { retry } = await recordWebhookAttempt({
    database: params.database,
    deliveryId: row.delivery.id,
    webhookId: row.webhook.id,
    attempts: row.delivery.attempts,
    isTest: row.delivery.eventType === "webhook.test",
    attempt,
    now,
  });

  if (retry) {
    throw new Error(attempt.error ?? "Webhook delivery failed");
  }
};
