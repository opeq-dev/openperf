import { afterAll, describe, expect, it } from "bun:test";

import { eq } from "drizzle-orm";

import { webhookDelivery } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { DELIVERY_RETENTION_DAYS } from "../../constants";
import { insertTestWebhook } from "../../libs/testing";
import { cleanWebhookDeliveries } from "./clean-webhook-deliveries";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

describe("cleanWebhookDeliveries", () => {
  it("should delete only the deliveries older than the retention", async () => {
    const organizationId = await insertTestProject(database);
    const target = await insertTestWebhook(database, { organizationId });
    await database.insert(webhookDelivery).values(
      [
        { eventId: "expired", createdAt: daysAgo(DELIVERY_RETENTION_DAYS + 1) },
        { eventId: "kept", createdAt: daysAgo(DELIVERY_RETENTION_DAYS - 1) },
      ].map((row) => ({
        eventId: row.eventId,
        createdAt: row.createdAt,
        webhookId: target.id,
        eventType: "webhook.test" as const,
        dedupeKey: row.eventId,
        payload: {
          id: row.eventId,
          type: "webhook.test" as const,
          timestamp: row.createdAt.toISOString(),
          organization: { id: organizationId, slug: "acme" },
          project: null,
          data: { webhookId: target.id },
        },
      })),
    );

    await cleanWebhookDeliveries({ database });

    const remaining = await database
      .select({ eventId: webhookDelivery.eventId })
      .from(webhookDelivery)
      .where(eq(webhookDelivery.webhookId, target.id));
    expect(remaining).toEqual([{ eventId: "kept" }]);
  });
});
