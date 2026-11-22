import {
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { Cache } from "@openperf/server/cache";
import type { RateLimiter } from "@openperf/server/http";
import {
  type DemoProjectSeedJob,
  ingestQueues,
  invalidateProjectKey,
  type ProjectCleanupJob,
} from "@openperf/server/ingest";
import { type Database, project } from "@openperf/server/postgres";
import type { InboundFilter } from "@openperf/shared";
import { and, asc, eq, isNotNull } from "drizzle-orm";
import { unique } from "radashi";
import { ulid } from "ulid";

import { AuditService, buildChanges } from "../../common/audit";
import { buildApiError, requireCreated, requireFound } from "../../common/http";
import { JobQueueService } from "../../common/jobs";
import { DemoProjectLimiter } from "./constants";
import type { ProjectColor, ProjectFramework, ProjectType } from "./dto";
import { createDsn, createSlug, pickProjectColor } from "./libs";

interface CreateDemoParams {
  organizationId: string;
  userId: string;
}

interface CreateParams {
  color?: ProjectColor | undefined;
  framework?: ProjectFramework | undefined;
  name: string;
  organizationId: string;
  type: ProjectType;
}

interface RemoveParams {
  organizationId: string;
  projectId: string;
}

interface RequireProjectParams {
  organizationId: string;
  projectId: string;
}

interface UpdateParams {
  allowedOrigins?: string[] | undefined;
  color?: ProjectColor | undefined;
  filteredQueryParams?: null | string[] | undefined;
  framework?: null | ProjectFramework | undefined;
  inboundFilters?: InboundFilter[] | undefined;
  name?: string | undefined;
  organizationId: string;
  projectId: string;
}

const pickAuditFields = (value: typeof project.$inferSelect) => ({
  name: value.name,
  allowedOrigins: value.allowedOrigins,
  filteredQueryParams: value.filteredQueryParams,
  inboundFilters: value.inboundFilters,
  framework: value.framework,
  color: value.color,
});

@Injectable()
export class ProjectService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly cache: Cache,
    private readonly jobs: JobQueueService,
    private readonly auditLog: AuditService,
    @Inject(DemoProjectLimiter) private readonly demoLimiter: RateLimiter,
  ) {}

  private async requireProject({ projectId, organizationId }: RequireProjectParams) {
    const [found] = await this.database
      .select()
      .from(project)
      .where(and(eq(project.id, projectId), eq(project.organizationId, organizationId)))
      .limit(1);

    if (!found) {
      throw new ForbiddenException(buildApiError("PROJECT_ACCESS_DENIED", "Project access denied"));
    }

    return found;
  }

  async findAll(organizationId: string) {
    return this.database
      .select()
      .from(project)
      .where(eq(project.organizationId, organizationId))
      .orderBy(asc(project.name));
  }

  async create({ organizationId, name, type, framework, color }: CreateParams) {
    const used = color
      ? []
      : await this.database
          .select({ color: project.color })
          .from(project)
          .where(eq(project.organizationId, organizationId));
    const [created] = await this.database
      .insert(project)
      .values({
        id: ulid(),
        organizationId,
        name,
        slug: createSlug(name),
        type,
        framework: framework ?? null,
        color: color ?? pickProjectColor(used.map((row) => row.color)),
        dsn: createDsn(),
      })
      .returning();

    const row = requireCreated(created, "Project");

    await this.auditLog.record({
      action: "project.created",
      projectId: row.id,
      target: { type: "project", id: row.id, label: row.name },
      details: { type: row.type, framework: row.framework, color: row.color },
    });

    return row;
  }

  async createDemo({ organizationId, userId }: CreateDemoParams) {
    const created = await this.database.transaction(async (transaction) => {
      const [existing] = await transaction
        .select({ id: project.id })
        .from(project)
        .where(eq(project.organizationId, organizationId))
        .limit(1);

      if (existing) {
        return null;
      }

      if ((await this.demoLimiter.consume(userId)) !== null) {
        throw new HttpException(
          buildApiError("DEMO_PROJECT_RATE_LIMITED", "Too many demo projects"),
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      const [row] = await transaction
        .insert(project)
        .values({
          id: ulid(),
          organizationId,
          name: "Demo",
          slug: createSlug("demo"),
          type: "node",
          color: pickProjectColor([]),
          dsn: createDsn(),
          demo: "seeding",
        })
        .onConflictDoNothing({
          target: project.organizationId,
          where: isNotNull(project.demo),
        })
        .returning();

      if (row) {
        await this.jobs.send({
          name: ingestQueues.demoProjectSeed,
          data: { projectId: row.id } satisfies DemoProjectSeedJob,
          transaction,
        });
      }

      return row ?? null;
    });

    if (!created) {
      throw new ConflictException(
        buildApiError(
          "ORGANIZATION_HAS_PROJECTS",
          "A demo project can only be created in an organization without projects",
        ),
      );
    }

    await this.auditLog.record({
      action: "project.created",
      projectId: created.id,
      target: { type: "project", id: created.id, label: created.name },
      details: { type: created.type, framework: created.framework, color: created.color },
    });

    return created;
  }

  async update({
    projectId,
    organizationId,
    name,
    allowedOrigins,
    filteredQueryParams,
    inboundFilters,
    framework,
    color,
  }: UpdateParams) {
    const existing = await this.requireProject({ projectId, organizationId });

    const [row] = await this.database
      .update(project)
      .set({
        ...(name ? { name } : {}),
        ...(allowedOrigins
          ? { allowedOrigins: unique(allowedOrigins.map((value) => new URL(value).origin)) }
          : {}),
        ...(filteredQueryParams === undefined
          ? {}
          : {
              filteredQueryParams:
                filteredQueryParams &&
                unique(filteredQueryParams.map((value) => value.toLowerCase())),
            }),
        ...(inboundFilters ? { inboundFilters: unique(inboundFilters) } : {}),
        ...(framework === undefined ? {} : { framework }),
        ...(color ? { color } : {}),
      })
      .where(eq(project.id, projectId))
      .returning();

    const updated = requireFound(row, buildApiError("PROJECT_NOT_FOUND", "Project not found"));
    await this.auditLog.record({
      action: "project.updated",
      projectId: updated.id,
      target: { type: "project", id: updated.id, label: updated.name },
      details: buildChanges(pickAuditFields(existing), pickAuditFields(updated)),
    });
    await invalidateProjectKey(this.cache, updated.dsn);
    return updated;
  }

  async remove({ projectId, organizationId }: RemoveParams) {
    const existing = await this.requireProject({ projectId, organizationId });

    await this.database.transaction(async (transaction) => {
      await transaction.delete(project).where(eq(project.id, existing.id));
      await this.jobs.send({
        name: ingestQueues.projectCleanup,
        data: { projectId: existing.id } satisfies ProjectCleanupJob,
        transaction,
      });
    });

    await this.auditLog.record({
      action: "project.deleted",
      projectId: existing.id,
      target: { type: "project", id: existing.id, label: existing.name },
    });
    await invalidateProjectKey(this.cache, existing.dsn);
    return { id: existing.id };
  }
}
