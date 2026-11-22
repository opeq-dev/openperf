import { ConflictException, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Database, release, releaseProject } from "@openperf/server/postgres";
import { findRelease, listReleases } from "@openperf/server/releases";
import { publishWebhookEvent } from "@openperf/server/webhooks";
import { and, desc, eq, getTableColumns, inArray, lt, ne, sql } from "drizzle-orm";

import { AuditService } from "../../common/audit";
import { buildApiError, requireCreated, requireFound } from "../../common/http";
import { JobQueueService } from "../../common/jobs";
import { isUniqueViolation } from "../../common/stores";
import type { ReleaseProjectUpsert, ReleasesQuery } from "./dto";
import type { ReleaseAccess, ReleaseRow } from "./types";

interface FindVersionsParams {
  organizationId: string;
  projectIds: readonly string[];
}

interface ListParams {
  organizationId: string;
  query: ReleasesQuery;
}

interface LookUpParams {
  organizationId: string;
  projectId: string;
  version: string;
}

interface UpsertProjectParams {
  input: ReleaseProjectUpsert;
  organizationId: string;
  projectId: string;
  userId: null | string;
  version: string;
}

@Injectable()
export class ReleaseService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly auditLog: AuditService,
    private readonly jobs: JobQueueService,
  ) {}

  list({ organizationId, query }: ListParams) {
    return listReleases({ database: this.database, organizationId, filter: query });
  }

  async requireOne(params: ReleaseAccess) {
    return requireFound(
      await findRelease({
        database: this.database,
        id: params.id,
        organizationId: params.organizationId,
      }),
      buildApiError("RELEASE_NOT_FOUND", "Release not found"),
    );
  }

  async findVersions({ organizationId, projectIds }: FindVersionsParams) {
    const rows = await this.database
      .selectDistinct({ version: release.version, createdAt: release.createdAt })
      .from(release)
      .innerJoin(releaseProject, eq(releaseProject.releaseId, release.id))
      .where(
        and(
          eq(release.organizationId, organizationId),
          inArray(releaseProject.projectId, [...projectIds]),
        ),
      )
      .orderBy(desc(release.createdAt))
      .limit(100);

    return rows.map((row) => row.version);
  }

  async lookUp({ organizationId, projectId, version }: LookUpParams) {
    const [row] = await this.database
      .select({ id: release.id, version: release.version })
      .from(releaseProject)
      .innerJoin(release, eq(release.id, releaseProject.releaseId))
      .where(
        and(
          eq(release.organizationId, organizationId),
          eq(releaseProject.projectId, projectId),
          eq(releaseProject.version, version),
        ),
      )
      .limit(1);

    return requireFound(row, buildApiError("RELEASE_NOT_FOUND", "Release not found"));
  }

  async findPrevious(row: ReleaseRow) {
    const rows = await this.database
      .select({ id: release.id, version: release.version })
      .from(release)
      .where(
        and(eq(release.organizationId, row.organizationId), lt(release.createdAt, row.createdAt)),
      )
      .orderBy(desc(release.createdAt), desc(release.id))
      .limit(1);

    return rows[0] ?? null;
  }

  async upsertProject(params: UpsertProjectParams) {
    const projectVersion = params.input.version ?? params.version;

    const conflict = new ConflictException(
      buildApiError(
        "RELEASE_VERSION_CONFLICT",
        `Version ${projectVersion} of this project already belongs to another release`,
      ),
    );

    const boss = await this.jobs.getStartedBoss();

    try {
      const saved = await this.database.transaction(async (transaction) => {
        const [created] = await transaction
          .insert(release)
          .values({
            organizationId: params.organizationId,
            version: params.version,
            createdBy: params.userId,
          })
          .onConflictDoUpdate({
            target: [release.organizationId, release.version],
            set: { version: params.version },
          })
          .returning({ ...getTableColumns(release), inserted: sql<boolean>`xmax = 0` });

        const { inserted, ...owner } = requireCreated(created, "Release");

        const [taken] = await transaction
          .select({ releaseId: releaseProject.releaseId })
          .from(releaseProject)
          .where(
            and(
              eq(releaseProject.projectId, params.projectId),
              eq(releaseProject.version, projectVersion),
              ne(releaseProject.releaseId, owner.id),
            ),
          )
          .limit(1);

        if (taken) {
          throw conflict;
        }

        const [component] = await transaction
          .insert(releaseProject)
          .values({
            releaseId: owner.id,
            projectId: params.projectId,
            version: projectVersion,
            ref: params.input.ref ?? null,
          })
          .onConflictDoUpdate({
            target: [releaseProject.releaseId, releaseProject.projectId],
            set: {
              version: projectVersion,
              ...(params.input.ref === undefined ? {} : { ref: params.input.ref }),
            },
          })
          .returning({ ...getTableColumns(releaseProject), inserted: sql<boolean>`xmax = 0` });

        if (component?.inserted) {
          await publishWebhookEvent({
            transaction,
            boss,
            projectId: params.projectId,
            type: "release.created",
            dedupeKey: `release:${component.id}`,
            data: {
              release: {
                id: owner.id,
                version: owner.version,
                projectVersion: component.version,
                ref: component.ref,
                url: owner.url,
                releasedAt: owner.releasedAt?.toISOString() ?? null,
              },
            },
          });
        }

        return { inserted, owner };
      });

      await this.auditLog.record({
        action: saved.inserted ? "release.created" : "release.updated",
        projectId: params.projectId,
        target: { type: "release", id: saved.owner.id, label: saved.owner.version },
        details: { projectVersion, ref: params.input.ref },
      });

      return saved.owner;
    } catch (error) {
      throw isUniqueViolation(error) ? conflict : error;
    }
  }

  async remove(params: ReleaseAccess) {
    const owner = await this.requireOne(params);
    await this.database.delete(release).where(eq(release.id, owner.id));
    await this.auditLog.record({
      action: "release.deleted",
      target: { type: "release", id: owner.id, label: owner.version },
    });
    return { id: owner.id };
  }
}
