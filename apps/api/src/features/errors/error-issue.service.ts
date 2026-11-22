import { BadRequestException, ConflictException, Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import type { ErrorGroupTriage } from "@openperf/server/errors";
import { type Database, errorGroupIssue } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";

import type { RequestActor } from "../../common/auth";
import { buildApiError, requireFound } from "../../common/http";
import { ENVIRONMENT, type Environment } from "../../config";
import { IntegrationIssueService } from "../integrations";
import { findOrganizationSlug } from "../organizations/libs";
import type { ErrorIssueCreate } from "./dto";

interface CreateParams {
  actor: RequestActor;
  group: ErrorGroupTriage;
  input: ErrorIssueCreate;
}

@Injectable()
export class ErrorIssueService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly integrationIssues: IntegrationIssueService,
    @Inject(ENVIRONMENT) private readonly environment: Environment,
  ) {}

  async findByGroup(errorGroupId: string) {
    const [found] = await this.database
      .select()
      .from(errorGroupIssue)
      .where(eq(errorGroupIssue.errorGroupId, errorGroupId))
      .limit(1);

    return found ?? null;
  }

  async create(params: CreateParams) {
    if (await this.findByGroup(params.group.id)) {
      throw new ConflictException(
        buildApiError("ERROR_ISSUE_EXISTS", "This error already has an issue"),
      );
    }

    const organizationSlug = await findOrganizationSlug({
      database: this.database,
      organizationId: params.actor.organizationId,
    });

    if (!organizationSlug) {
      throw new BadRequestException(
        buildApiError("ORGANIZATION_REQUIRED", "Select an organization"),
      );
    }

    const url = new URL(
      `/${encodeURIComponent(organizationSlug)}/errors/${encodeURIComponent(params.group.id)}`,
      this.environment.APP_DASHBOARD_ORIGIN,
    );

    url.searchParams.set("projectIds", JSON.stringify([params.group.projectId]));

    const created = await this.integrationIssues.createIssue({
      organizationId: params.actor.organizationId,
      integrationId: params.input.integrationId,
      teamId: params.input.teamId,
      title: params.input.title,
      description: params.input.description,
      url: url.href,
    });

    const [saved] = await this.database
      .insert(errorGroupIssue)
      .values({
        errorGroupId: params.group.id,
        integrationId: params.input.integrationId,
        provider: created.provider,
        externalId: created.id,
        identifier: created.identifier,
        title: created.title,
        url: created.url,
        createdBy: params.actor.userId,
      })
      .onConflictDoNothing({ target: errorGroupIssue.errorGroupId })
      .returning();

    if (!saved) {
      throw new ConflictException(
        buildApiError("ERROR_ISSUE_EXISTS", "This error already has an issue"),
      );
    }

    return saved;
  }

  async remove(errorGroupId: string) {
    const [removed] = await this.database
      .delete(errorGroupIssue)
      .where(eq(errorGroupIssue.errorGroupId, errorGroupId))
      .returning({ id: errorGroupIssue.id });

    return requireFound(removed, buildApiError("ERROR_ISSUE_NOT_FOUND", "This error has no issue"));
  }
}
