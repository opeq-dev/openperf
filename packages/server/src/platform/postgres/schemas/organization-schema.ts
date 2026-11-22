import { type InboundFilter, inboundFilters } from "@openperf/shared";
import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import {
  apiTokenScopes,
  projectColors,
  projectDemoStates,
  projectFrameworks,
  projectTypes,
} from "../constants";
import { indexNotNull, referenceColumn, timestamps, ulidId } from "../libs/columns";
import { organization, user } from "./auth-schema";

export const apiTokenScope = pgEnum("api_token_scope", apiTokenScopes);

export const project = pgTable(
  "project",
  {
    id: text("id").primaryKey(),
    organizationId: referenceColumn("organization_id", () => organization.id),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    type: text("type", { enum: projectTypes }).notNull(),
    framework: text("framework", { enum: projectFrameworks }),
    color: text("color", { enum: projectColors }).notNull(),
    dsn: text("dsn").notNull(),
    allowedOrigins: jsonb("allowed_origins").$type<string[]>().default([]).notNull(),
    filteredQueryParams: jsonb("filtered_query_params").$type<string[]>(),
    inboundFilters: jsonb("inbound_filters")
      .$type<InboundFilter[]>()
      .default([...inboundFilters])
      .notNull(),
    demo: text("demo", { enum: projectDemoStates }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("project_organization_slug_unique").on(table.organizationId, table.slug),
    uniqueIndex("project_dsn_unique").on(table.dsn),
    uniqueIndex("project_organization_demo_unique")
      .on(table.organizationId)
      .where(sql`${table.demo} IS NOT NULL`),
  ],
);

export const hiddenEnvironment = pgTable(
  "hidden_environment",
  {
    organizationId: referenceColumn("organization_id", () => organization.id),
    value: text("value").notNull(),
  },
  (table) => [primaryKey({ columns: [table.organizationId, table.value] })],
);

export const apiToken = pgTable(
  "api_token",
  {
    id: ulidId,
    organizationId: referenceColumn("organization_id", () => organization.id),
    name: text("name").notNull(),
    scope: apiTokenScope("scope").notNull().default("write"),
    tokenHash: text("token_hash").notNull(),
    start: text("start").notNull(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("api_token_token_hash_unique").on(table.tokenHash),
    index("api_token_organization_created_idx").on(table.organizationId, table.createdAt.desc()),
    indexNotNull("api_token_created_by_idx", table.createdBy),
  ],
);

export const organizationSetting = pgTable("organization_setting", {
  organizationId: text("organization_id")
    .primaryKey()
    .references(() => organization.id, { onDelete: "cascade" }),
  mcpEnabled: boolean("mcp_enabled").default(false).notNull(),
  ...timestamps,
});
