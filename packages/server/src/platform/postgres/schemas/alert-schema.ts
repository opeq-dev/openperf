import { sql } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import {
  alertChannels,
  alertComparisons,
  alertEventTypes,
  alertPhases,
  alertRuleKinds,
  notificationDeliveryStatuses,
} from "../constants";
import { indexNotNull, referenceColumn, timestamps, ulidId } from "../libs/columns";
import type { AlertSnapshot } from "../types";
import { organization, user } from "./auth-schema";
import { integration } from "./integration-schema";
import { project } from "./organization-schema";

export const alertRule = pgTable(
  "alert_rule",
  {
    id: ulidId,
    organizationId: referenceColumn("organization_id", () => organization.id),
    projectId: referenceColumn("project_id", () => project.id),
    name: text("name").notNull(),
    kind: text("kind", { enum: alertRuleKinds }).notNull(),
    environments: jsonb("environments").$type<string[]>().default([]).notNull(),
    comparison: text("comparison", { enum: alertComparisons }),
    threshold: doublePrecision("threshold"),
    windowMinutes: integer("window_minutes"),
    cooldownMinutes: integer("cooldown_minutes").default(30).notNull(),
    notifyRecovery: boolean("notify_recovery").default(true).notNull(),
    enabled: boolean("enabled").default(true).notNull(),
    mutedUntil: timestamp("muted_until", { withTimezone: true }),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    index("alert_rule_organization_created_idx").on(table.organizationId, table.createdAt.desc()),
    index("alert_rule_project_kind_idx").on(table.projectId, table.kind),
    indexNotNull("alert_rule_created_by_idx", table.createdBy),
  ],
);

export type AlertRule = typeof alertRule.$inferSelect;

export const alertRuleIntegration = pgTable(
  "alert_rule_integration",
  {
    ruleId: referenceColumn("rule_id", () => alertRule.id),
    integrationId: referenceColumn("integration_id", () => integration.id),
  },
  (table) => [
    primaryKey({ columns: [table.ruleId, table.integrationId] }),
    index("alert_rule_integration_integration_idx").on(table.integrationId),
  ],
);

export const alertRuleSubscriber = pgTable(
  "alert_rule_subscriber",
  {
    ruleId: referenceColumn("rule_id", () => alertRule.id),
    userId: referenceColumn("user_id", () => user.id),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    primaryKey({ columns: [table.ruleId, table.userId] }),
    index("alert_rule_subscriber_user_idx").on(table.userId),
  ],
);

export const alertState = pgTable(
  "alert_state",
  {
    ruleId: referenceColumn("rule_id", () => alertRule.id),
    subject: text("subject").default("").notNull(),
    phase: text("phase", { enum: alertPhases }).default("ok").notNull(),
    lastValue: doublePrecision("last_value"),
    firingSince: timestamp("firing_since", { withTimezone: true }),
    lastEvaluatedAt: timestamp("last_evaluated_at", { withTimezone: true }),
    lastNotifiedAt: timestamp("last_notified_at", { withTimezone: true }),
  },
  (table) => [primaryKey({ columns: [table.ruleId, table.subject] })],
);

export const alertEvent = pgTable(
  "alert_event",
  {
    id: ulidId,
    organizationId: referenceColumn("organization_id", () => organization.id),
    projectId: referenceColumn("project_id", () => project.id),
    ruleId: referenceColumn("rule_id", () => alertRule.id),
    type: text("type", { enum: alertEventTypes }).notNull(),
    subject: text("subject").default("").notNull(),
    dedupeKey: text("dedupe_key").notNull(),
    snapshot: jsonb("snapshot").$type<AlertSnapshot>().notNull(),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    uniqueIndex("alert_event_dedupe_key_unique").on(table.dedupeKey),
    index("alert_event_rule_created_idx").on(table.ruleId, table.createdAt.desc()),
    index("alert_event_organization_created_idx").on(table.organizationId, table.createdAt.desc()),
    index("alert_event_project_idx").on(table.projectId),
    index("alert_event_created_idx").on(table.createdAt),
  ],
);

export const notificationDelivery = pgTable(
  "notification_delivery",
  {
    id: ulidId,
    eventId: referenceColumn("event_id", () => alertEvent.id),
    channel: text("channel", { enum: alertChannels }).notNull(),
    integrationId: text("integration_id").references(() => integration.id, {
      onDelete: "set null",
    }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    status: text("status", { enum: notificationDeliveryStatuses }).default("pending").notNull(),
    attempts: integer("attempts").default(0).notNull(),
    error: text("error"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("notification_delivery_event_idx").on(table.eventId),
    uniqueIndex("notification_delivery_event_integration_unique")
      .on(table.eventId, table.integrationId)
      .where(sql`${table.integrationId} IS NOT NULL`),
    uniqueIndex("notification_delivery_event_user_unique")
      .on(table.eventId, table.userId)
      .where(sql`${table.userId} IS NOT NULL`),
    indexNotNull("notification_delivery_integration_idx", table.integrationId),
    indexNotNull("notification_delivery_user_idx", table.userId),
  ],
);
