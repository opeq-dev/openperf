import { index, integer, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core";

import { codeProviders, repositoryStatuses } from "../constants";
import { referenceColumn, timestamps, ulidId } from "../libs/columns";
import { organization } from "./auth-schema";
import { integration } from "./integration-schema";
import { project } from "./organization-schema";

export const repository = pgTable(
  "repository",
  {
    id: ulidId,
    organizationId: referenceColumn("organization_id", () => organization.id),
    integrationId: referenceColumn("integration_id", () => integration.id),
    provider: text("provider", { enum: codeProviders }).notNull(),
    externalId: text("external_id").notNull(),
    name: text("name").notNull(),
    url: text("url").notNull(),
    defaultBranch: text("default_branch").notNull(),
    status: text("status", { enum: repositoryStatuses }).default("active").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("repository_integration_external_unique").on(table.integrationId, table.externalId),
    index("repository_organization_name_idx").on(table.organizationId, table.name),
  ],
);

export const codeMapping = pgTable(
  "code_mapping",
  {
    id: ulidId,
    projectId: referenceColumn("project_id", () => project.id),
    repositoryId: referenceColumn("repository_id", () => repository.id),
    stackRoot: text("stack_root").notNull(),
    sourceRoot: text("source_root").notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("code_mapping_project_stack_root_unique").on(table.projectId, table.stackRoot),
    index("code_mapping_repository_idx").on(table.repositoryId),
  ],
);

export const sourceMap = pgTable(
  "source_map",
  {
    id: ulidId,
    projectId: referenceColumn("project_id", () => project.id),
    version: text("version").notNull(),
    file: text("file").notNull(),
    storageKey: text("storage_key").notNull(),
    size: integer("size").notNull(),
    sha256: text("sha256").notNull(),
    createdAt: timestamps.createdAt,
  },
  (table) => [
    uniqueIndex("source_map_project_version_file_unique").on(
      table.projectId,
      table.version,
      table.file,
    ),
  ],
);
