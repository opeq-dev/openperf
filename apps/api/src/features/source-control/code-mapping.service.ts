import { ConflictException, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { codeMapping, type Database, project, repository } from "@openperf/server/postgres";
import { and, asc, eq, inArray } from "drizzle-orm";

import { AuditService, buildChanges } from "../../common/audit";
import type { ActorTarget, UserActor } from "../../common/auth";
import { buildApiError, requireCreated, requireFound } from "../../common/http";
import { isUniqueViolation } from "../../common/stores";
import type { RepositorySummary } from "../integrations";
import type { CodeMappingCreate, CodeMappingUpdate } from "./dto";
import type { CodeMapping } from "./response";

const selection = {
  mapping: codeMapping,
  repository: {
    id: repository.id,
    integrationId: repository.integrationId,
    provider: repository.provider,
    name: repository.name,
    url: repository.url,
    defaultBranch: repository.defaultBranch,
  },
};

interface MappingRow {
  mapping: typeof codeMapping.$inferSelect;
  repository: RepositorySummary;
}

const toConflict = (error: unknown) =>
  isUniqueViolation(error)
    ? new ConflictException(
        buildApiError(
          "CODE_MAPPING_CONFLICT",
          "This project already maps the stack root to a repository",
        ),
      )
    : error;

const toCodeMapping = (row: MappingRow): CodeMapping =>
  Object.assign(row.mapping, { repository: row.repository });

interface CreateParams extends UserActor {
  input: CodeMappingCreate;
}

interface RequireRepositoryParams {
  organizationId: string;
  repositoryId: string;
}

interface UpdateParams extends ActorTarget {
  input: CodeMappingUpdate;
}

const toAuditTarget = (mapping: CodeMapping) => ({
  type: "code_mapping",
  id: mapping.id,
  label: `${mapping.stackRoot} → ${mapping.repository.name}`,
});

const pickAuditFields = (mapping: CodeMapping) => ({
  repository: mapping.repository.name,
  stackRoot: mapping.stackRoot,
  sourceRoot: mapping.sourceRoot,
});

@Injectable()
export class CodeMappingService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly auditLog: AuditService,
  ) {}

  private readMappings() {
    return this.database
      .select(selection)
      .from(codeMapping)
      .innerJoin(repository, eq(repository.id, codeMapping.repositoryId))
      .$dynamic();
  }

  private async requireRepository(params: RequireRepositoryParams) {
    const [found] = await this.database
      .select({ id: repository.id })
      .from(repository)
      .where(
        and(
          eq(repository.id, params.repositoryId),
          eq(repository.organizationId, params.organizationId),
          eq(repository.status, "active"),
        ),
      )
      .limit(1);

    requireFound(found, buildApiError("REPOSITORY_NOT_FOUND", "Repository not found"));
  }

  private async readOne({ id, organizationId }: ActorTarget) {
    const [row] = await this.readMappings()
      .innerJoin(project, eq(project.id, codeMapping.projectId))
      .where(and(eq(codeMapping.id, id), eq(project.organizationId, organizationId)))
      .limit(1);

    return toCodeMapping(
      requireFound(row, buildApiError("CODE_MAPPING_NOT_FOUND", "Code mapping not found")),
    );
  }

  async list(projectIds: readonly string[]) {
    if (projectIds.length === 0) {
      return [];
    }

    const rows = await this.readMappings()
      .where(and(inArray(codeMapping.projectId, [...projectIds]), eq(repository.status, "active")))
      .orderBy(asc(codeMapping.projectId), asc(codeMapping.stackRoot), asc(codeMapping.id));

    return rows.map((row) => toCodeMapping(row));
  }

  async findForProject(projectId: string) {
    return this.readMappings().where(
      and(eq(codeMapping.projectId, projectId), eq(repository.status, "active")),
    );
  }

  async create(params: CreateParams) {
    await this.requireRepository({ ...params, repositoryId: params.input.repositoryId });

    let created: { id: string } | undefined;

    try {
      [created] = await this.database
        .insert(codeMapping)
        .values(params.input)
        .returning({ id: codeMapping.id });
    } catch (error) {
      throw toConflict(error);
    }

    const mapping = await this.readOne({
      ...params,
      id: requireCreated(created, "Code mapping").id,
    });

    await this.auditLog.record({
      action: "code_mapping.created",
      projectId: mapping.projectId,
      target: toAuditTarget(mapping),
      details: pickAuditFields(mapping),
    });

    return mapping;
  }

  async update(params: UpdateParams) {
    const existing = await this.readOne(params);

    if (params.input.repositoryId) {
      await this.requireRepository({ ...params, repositoryId: params.input.repositoryId });
    }

    try {
      await this.database
        .update(codeMapping)
        .set({ ...params.input })
        .where(eq(codeMapping.id, params.id));
    } catch (error) {
      throw toConflict(error);
    }

    const mapping = await this.readOne(params);

    await this.auditLog.record({
      action: "code_mapping.updated",
      projectId: mapping.projectId,
      target: toAuditTarget(mapping),
      details: buildChanges(pickAuditFields(existing), pickAuditFields(mapping)),
    });

    return mapping;
  }

  async remove(params: ActorTarget) {
    const existing = await this.readOne(params);

    await this.database.delete(codeMapping).where(eq(codeMapping.id, params.id));
    await this.auditLog.record({
      action: "code_mapping.deleted",
      projectId: existing.projectId,
      target: toAuditTarget(existing),
    });

    return { id: params.id };
  }
}
