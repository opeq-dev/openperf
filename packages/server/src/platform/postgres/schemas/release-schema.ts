import { index, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

import { indexNotNull, referenceColumn, timestamps, ulidId } from "../libs/columns";
import { organization, user } from "./auth-schema";
import { project } from "./organization-schema";

export const release = pgTable(
  "release",
  {
    id: ulidId,
    organizationId: referenceColumn("organization_id", () => organization.id),
    version: text("version").notNull(),
    url: text("url"),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("release_organization_version_unique").on(table.organizationId, table.version),
    index("release_organization_created_idx").on(table.organizationId, table.createdAt.desc()),
    indexNotNull("release_created_by_idx", table.createdBy),
  ],
);

export const releaseProject = pgTable(
  "release_project",
  {
    id: ulidId,
    releaseId: referenceColumn("release_id", () => release.id),
    projectId: referenceColumn("project_id", () => project.id),
    version: text("version").notNull(),
    ref: text("ref"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("release_project_release_project_unique").on(table.releaseId, table.projectId),
    uniqueIndex("release_project_project_version_unique").on(table.projectId, table.version),
    index("release_project_project_created_idx").on(table.projectId, table.createdAt.desc()),
  ],
);

export const deploy = pgTable(
  "deploy",
  {
    id: ulidId,
    releaseProjectId: referenceColumn("release_project_id", () => releaseProject.id),
    environment: text("environment").notNull(),
    name: text("name"),
    url: text("url"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }).defaultNow().notNull(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    index("deploy_release_project_finished_idx").on(
      table.releaseProjectId,
      table.finishedAt.desc(),
    ),
    index("deploy_environment_release_project_finished_idx").on(
      table.environment,
      table.releaseProjectId,
      table.finishedAt.desc(),
    ),
    indexNotNull("deploy_created_by_idx", table.createdBy),
  ],
);
