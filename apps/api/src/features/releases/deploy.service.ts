import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Database, deploy, releaseProject } from "@openperf/server/postgres";
import { publishWebhookEvent } from "@openperf/server/webhooks";
import { desc, eq, getTableColumns, inArray, type SQL } from "drizzle-orm";
import { unique } from "radashi";

import { AuditService } from "../../common/audit";
import { buildApiError } from "../../common/http";
import { JobQueueService } from "../../common/jobs";
import type { DeployCreate } from "./dto";
import { ReleaseProjectService } from "./release-project.service";
import { ReleaseService } from "./release.service";
import type { ReleaseAccess } from "./types";

interface CreateParams extends ReleaseAccess {
  input: DeployCreate;
}

@Injectable()
export class DeployService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly releases: ReleaseService,
    private readonly releaseProjects: ReleaseProjectService,
    private readonly auditLog: AuditService,
    private readonly jobs: JobQueueService,
  ) {}

  private async findDeploys(where: SQL) {
    return this.database
      .select({
        ...getTableColumns(deploy),
        releaseId: releaseProject.releaseId,
        projectId: releaseProject.projectId,
        version: releaseProject.version,
      })
      .from(deploy)
      .innerJoin(releaseProject, eq(releaseProject.id, deploy.releaseProjectId))
      .where(where)
      .orderBy(desc(deploy.finishedAt), desc(deploy.id));
  }

  async create(params: CreateParams) {
    const owner = await this.releases.requireOne(params);
    const components = await this.releaseProjects.listForReleases([owner.id]);

    const selected = params.input.projectIds
      ? components.filter((component) => params.input.projectIds?.includes(component.projectId))
      : components;

    if (params.input.projectIds && selected.length !== unique(params.input.projectIds).length) {
      throw new BadRequestException(
        buildApiError("DEPLOY_PROJECT_NOT_IN_RELEASE", "Every project must be part of the release"),
      );
    }

    const finishedAt = params.input.finishedAt ? new Date(params.input.finishedAt) : new Date();

    const selectedById = new Map(selected.map((component) => [component.id, component]));

    const boss = await this.jobs.getStartedBoss();
    const rows = await this.database.transaction(async (transaction) => {
      const inserted = await transaction
        .insert(deploy)
        .values(
          selected.map((component) => ({
            releaseProjectId: component.id,
            environment: params.input.environment,
            name: params.input.name ?? null,
            url: params.input.url ?? null,
            startedAt: params.input.startedAt ? new Date(params.input.startedAt) : null,
            finishedAt,
            createdBy: params.userId,
          })),
        )
        .returning();

      for (const row of inserted) {
        const component = selectedById.get(row.releaseProjectId);

        if (component) {
          await publishWebhookEvent({
            transaction,
            boss,
            projectId: component.projectId,
            type: "release.deployed",
            dedupeKey: `deploy:${row.id}`,
            data: {
              release: {
                id: owner.id,
                version: owner.version,
                projectVersion: component.version,
                ref: component.ref,
                url: owner.url,
                releasedAt: owner.releasedAt?.toISOString() ?? null,
              },
              deploy: {
                id: row.id,
                environment: row.environment,
                name: row.name,
                url: row.url,
                startedAt: row.startedAt?.toISOString() ?? null,
                finishedAt: row.finishedAt.toISOString(),
              },
            },
          });
        }
      }

      return inserted;
    });

    await this.auditLog.record({
      action: "release.deployed",
      target: { type: "release", id: owner.id, label: owner.version },
      details: {
        environment: params.input.environment,
        projectIds: selected.map((component) => component.projectId),
      },
    });

    return this.findDeploys(
      inArray(
        deploy.id,
        rows.map((row) => row.id),
      ),
    );
  }

  async listForRelease(params: ReleaseAccess) {
    return this.findDeploys(
      eq(releaseProject.releaseId, (await this.releases.requireOne(params)).id),
    );
  }
}
