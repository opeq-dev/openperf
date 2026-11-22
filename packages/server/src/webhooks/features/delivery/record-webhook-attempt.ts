import { MAX_WEBHOOK_FAILURES } from "@openperf/shared";
import { eq, sql } from "drizzle-orm";

import { type Database, webhook, webhookDelivery } from "../../../platform/postgres";
import { DELIVERY_ATTEMPTS } from "../../libs/queue";
import type { WebhookAttempt } from "./types";

interface RecordWebhookAttemptParams {
  attempt: WebhookAttempt;
  attempts: number;
  database: Database;
  deliveryId: string;
  isTest: boolean;
  now: Date;
  webhookId: string;
}

export const recordWebhookAttempt = async (params: RecordWebhookAttemptParams) => {
  const sent = params.attempt.error === null;
  const failed = !sent && (params.attempt.final || params.attempts + 1 >= DELIVERY_ATTEMPTS);
  const unsentStatus = failed ? "failed" : "pending";

  await params.database.transaction(async (transaction) => {
    await transaction
      .update(webhookDelivery)
      .set({
        status: sent ? "sent" : unsentStatus,
        attempts: sql`${webhookDelivery.attempts} + 1`,
        error: params.attempt.error,
        responseStatus: params.attempt.responseStatus,
        responseBody: params.attempt.responseBody,
        durationMs: params.attempt.durationMs,
        sentAt: sent ? params.now : null,
      })
      .where(eq(webhookDelivery.id, params.deliveryId));

    if (sent && !params.isTest) {
      await transaction
        .update(webhook)
        .set({
          consecutiveFailures: 0,
          lastError: null,
          lastDeliveredAt: params.now,
        })
        .where(eq(webhook.id, params.webhookId));
    }

    if (failed && !params.isTest) {
      await transaction
        .update(webhook)
        .set({
          consecutiveFailures: sql`${webhook.consecutiveFailures} + 1`,
          enabled: sql`${webhook.enabled} AND ${webhook.consecutiveFailures} + 1 < ${MAX_WEBHOOK_FAILURES}`,
          lastError: params.attempt.error,
        })
        .where(eq(webhook.id, params.webhookId));
    }
  });

  return { retry: !sent && !failed };
};
