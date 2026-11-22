import { index, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

import { integrationProviders, integrationStatuses, issueProviders } from "../constants";
import { indexNotNull, referenceColumn, timestamps, ulidId } from "../libs/columns";
import type { IntegrationSettings } from "../types";
import { organization, user } from "./auth-schema";
import { errorGroup } from "./error-group-schema";

export const integration = pgTable(
  "integration",
  {
    id: ulidId,
    organizationId: referenceColumn("organization_id", () => organization.id),
    provider: text("provider", { enum: integrationProviders }).notNull(),
    name: text("name").notNull(),
    workspace: text("workspace"),
    externalId: text("external_id").notNull(),
    credentials: text("credentials").notNull(),
    status: text("status", { enum: integrationStatuses }).default("active").notNull(),
    lastError: text("last_error"),
    lastErrorAt: timestamp("last_error_at", { withTimezone: true }),
    lastDeliveredAt: timestamp("last_delivered_at", { withTimezone: true }),
    connectedBy: text("connected_by").references(() => user.id, { onDelete: "set null" }),
    connectedAt: timestamp("connected_at", { withTimezone: true }).defaultNow().notNull(),
    settings: jsonb("settings").$type<IntegrationSettings>().default({}).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("integration_external_unique").on(
      table.organizationId,
      table.provider,
      table.externalId,
    ),
    index("integration_organization_created_idx").on(table.organizationId, table.createdAt.desc()),
    index("integration_provider_external_idx").on(table.provider, table.externalId),
    indexNotNull("integration_connected_by_idx", table.connectedBy),
  ],
);

export const integrationConnection = pgTable(
  "integration_connection",
  {
    id: ulidId,
    tokenHash: text("token_hash").notNull(),
    organizationId: referenceColumn("organization_id", () => organization.id),
    userId: referenceColumn("user_id", () => user.id),
    provider: text("provider", { enum: integrationProviders }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    uniqueIndex("integration_connection_token_hash_unique").on(table.tokenHash),
    index("integration_connection_organization_idx").on(table.organizationId),
    index("integration_connection_user_idx").on(table.userId),
    index("integration_connection_expires_idx").on(table.expiresAt),
  ],
);

export const errorGroupIssue = pgTable(
  "error_group_issue",
  {
    id: ulidId,
    errorGroupId: referenceColumn("error_group_id", () => errorGroup.id),
    integrationId: text("integration_id").references(() => integration.id, {
      onDelete: "set null",
    }),
    provider: text("provider", { enum: issueProviders }).notNull(),
    externalId: text("external_id").notNull(),
    identifier: text("identifier").notNull(),
    title: text("title").notNull(),
    url: text("url").notNull(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    uniqueIndex("error_group_issue_error_group_unique").on(table.errorGroupId),
    indexNotNull("error_group_issue_integration_idx", table.integrationId),
    indexNotNull("error_group_issue_created_by_idx", table.createdBy),
  ],
);
