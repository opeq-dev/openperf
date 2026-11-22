import type { WebhookEventType } from "@openperf/shared";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { webhookDeliveryEventTypes, webhookDeliveryStatuses } from "../constants";
import { indexNotNull, referenceColumn, timestamps, ulidId } from "../libs/columns";
import type { WebhookPayload } from "../types";
import { organization, user } from "./auth-schema";

export const webhook = pgTable(
  "webhook",
  {
    id: ulidId,
    organizationId: referenceColumn("organization_id", () => organization.id),
    url: text("url").notNull(),
    secret: text("secret").notNull(),
    events: jsonb("events").$type<WebhookEventType[]>().default([]).notNull(),
    enabled: boolean("enabled").default(true).notNull(),
    consecutiveFailures: integer("consecutive_failures").default(0).notNull(),
    lastError: text("last_error"),
    lastDeliveredAt: timestamp("last_delivered_at", { withTimezone: true }),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    index("webhook_organization_created_idx").on(table.organizationId, table.createdAt.desc()),
    indexNotNull("webhook_created_by_idx", table.createdBy),
  ],
);

export type Webhook = typeof webhook.$inferSelect;

export const webhookDelivery = pgTable(
  "webhook_delivery",
  {
    id: ulidId,
    webhookId: referenceColumn("webhook_id", () => webhook.id),
    eventId: text("event_id").notNull(),
    eventType: text("event_type", { enum: webhookDeliveryEventTypes }).notNull(),
    dedupeKey: text("dedupe_key").notNull(),
    payload: jsonb("payload").$type<WebhookPayload>().notNull(),
    status: text("status", { enum: webhookDeliveryStatuses }).default("pending").notNull(),
    attempts: integer("attempts").default(0).notNull(),
    responseStatus: integer("response_status"),
    responseBody: text("response_body"),
    durationMs: integer("duration_ms"),
    error: text("error"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("webhook_delivery_webhook_dedupe_unique").on(table.webhookId, table.dedupeKey),
    index("webhook_delivery_webhook_created_idx").on(table.webhookId, table.createdAt.desc()),
    index("webhook_delivery_created_idx").on(table.createdAt),
  ],
);
