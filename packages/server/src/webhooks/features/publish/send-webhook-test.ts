import { eq } from "drizzle-orm";
import type { PgBoss } from "pg-boss";
import { ulid } from "ulid";

import { type Database, organization, webhook } from "../../../platform/postgres";
import { insertWebhookDeliveries } from "./insert-webhook-deliveries";

interface SendWebhookTestParams {
  boss: Pick<PgBoss, "insert">;
  database: Database;
  webhookId: string;
}

export const sendWebhookTest = async (params: SendWebhookTestParams) => {
  const id = ulid();

  await params.database.transaction(async (transaction) => {
    const [row] = await transaction
      .select({ id: organization.id, slug: organization.slug })
      .from(webhook)
      .innerJoin(organization, eq(organization.id, webhook.organizationId))
      .where(eq(webhook.id, params.webhookId))
      .limit(1);

    if (row) {
      await insertWebhookDeliveries({
        transaction,
        boss: params.boss,
        now: new Date(),
        webhookIds: [params.webhookId],
        dedupeKey: `test:${id}`,
        payload: {
          id,
          type: "webhook.test",
          createdAt: new Date().toISOString(),
          organization: row,
          project: null,
          data: { webhookId: params.webhookId },
        },
      });
    }
  });
};
