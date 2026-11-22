import { errorGroupStatuses, errorLevels, platforms } from "@openperf/shared";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { indexNotNull, referenceColumn, timestamps, ulidId } from "../libs/columns";
import { user } from "./auth-schema";
import { project } from "./organization-schema";

export const errorLevel = pgEnum("error_level", errorLevels);

export const errorGroup = pgTable(
  "error_group",
  {
    id: ulidId,
    projectId: referenceColumn("project_id", () => project.id),
    fingerprint: text("fingerprint").notNull(),
    type: text("type").notNull(),
    message: text("message").notNull(),
    culprit: text("culprit"),
    level: errorLevel("level").notNull(),
    platform: text("platform", { enum: platforms }).notNull(),
    handled: boolean("handled"),
    status: text("status", { enum: errorGroupStatuses }).notNull(),
    statusChangedAt: timestamp("status_changed_at", { withTimezone: true }).defaultNow().notNull(),
    statusChangedBy: text("status_changed_by").references(() => user.id, { onDelete: "set null" }),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull(),
    revision: integer("revision").default(1).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("error_group_project_fingerprint_unique").on(table.projectId, table.fingerprint),
    index("error_group_updated_at_idx").on(table.updatedAt),
    indexNotNull("error_group_status_changed_by_idx", table.statusChangedBy),
  ],
);

export const syncCursor = pgTable("sync_cursor", {
  name: text("name").primaryKey(),
  syncedAt: timestamp("synced_at", { withTimezone: true }).notNull(),
  ...timestamps,
});
