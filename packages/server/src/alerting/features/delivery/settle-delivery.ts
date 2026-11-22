import { eq, sql } from "drizzle-orm";
import { fromDrizzle, type PgBoss } from "pg-boss";

import { DEFAULT_RETRY_AFTER_SECONDS, recordIntegrationResult } from "../../../integrations";
import { type Database, notificationDelivery } from "../../../platform/postgres";
import { alertQueues, DELIVERY_ATTEMPTS } from "../../libs/queue";
import type { DeliverJob } from "../../types";
import type { DeliveryRow } from "./find-delivery";
import type { DeliveryOutcome } from "./types";

interface SettleDeliveryParams {
  boss: Pick<PgBoss, "send">;
  database: Database;
  outcome: DeliveryOutcome;
  row: DeliveryRow;
}

const toDeliveryChanges = (outcome: DeliveryOutcome, final: boolean) => {
  const now = new Date();

  if (outcome.error) {
    return {
      status: final ? ("failed" as const) : ("pending" as const),
      error: outcome.error.message,
      attempts: sql`${notificationDelivery.attempts} + 1`,
    };
  }

  if (outcome.skipped) {
    return { status: "skipped" as const, error: outcome.skipped };
  }

  return {
    status: "sent" as const,
    error: null,
    sentAt: now,
    attempts: sql`${notificationDelivery.attempts} + 1`,
  };
};

export const settleDelivery = async ({ boss, database, outcome, row }: SettleDeliveryParams) => {
  const final =
    outcome.error !== null &&
    (outcome.error.kind === "permanent" ||
      outcome.error.kind === "rejected" ||
      row.delivery.attempts + 1 >= DELIVERY_ATTEMPTS);

  await database.transaction(async (transaction) => {
    await transaction
      .update(notificationDelivery)
      .set(toDeliveryChanges(outcome, final))
      .where(eq(notificationDelivery.id, row.delivery.id));

    if (row.integration && !outcome.skipped && (final || !outcome.error)) {
      await recordIntegrationResult({
        database: transaction,
        integrationId: row.integration.id,
        error: outcome.error,
      });
    }

    if (outcome.error?.kind === "rate_limited" && !final) {
      await boss.send(alertQueues.deliver, { deliveryId: row.delivery.id } satisfies DeliverJob, {
        startAfter: outcome.error.retryAfterSeconds ?? DEFAULT_RETRY_AFTER_SECONDS,
        db: fromDrizzle(transaction, sql),
      });
    }
  });

  if (outcome.error && !final && outcome.error.kind !== "rate_limited") {
    throw outcome.error;
  }
};
