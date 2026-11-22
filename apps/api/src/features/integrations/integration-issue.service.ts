import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Integrations, type IssuesRuntime } from "@openperf/server/integrations";
import { type Database, integration, issueProviders } from "@openperf/server/postgres";
import { and, eq, inArray } from "drizzle-orm";

import { AuditService, buildChanges } from "../../common/audit";
import type { ActorTarget } from "../../common/auth";
import { buildApiError, requireFound } from "../../common/http";
import { INTEGRATIONS, runIntegrationCall } from "./libs";

interface CreateIssueParams {
  description: string;
  integrationId: string;
  organizationId: string;
  teamId: string;
  title: string;
  url: string;
}

interface FreshIssueCredentials {
  credentials: string;
  issues: IssuesRuntime;
}

interface OpenFreshCredentialsParams {
  id: string;
  organizationId: string;
}

interface UpdateSettingsParams extends ActorTarget {
  defaultTeamId: null | string;
}

@Injectable()
export class IntegrationIssueService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(INTEGRATIONS) private readonly integrations: Integrations,
    private readonly auditLog: AuditService,
  ) {}

  private async openFreshCredentials(
    params: OpenFreshCredentialsParams,
  ): Promise<FreshIssueCredentials> {
    return this.database.transaction(async (transaction) => {
      const [found] = await transaction
        .select()
        .from(integration)
        .where(
          and(eq(integration.id, params.id), eq(integration.organizationId, params.organizationId)),
        )
        .for("update")
        .limit(1);

      const row = requireFound(
        found,
        buildApiError("INTEGRATION_NOT_FOUND", "Integration not found"),
      );
      const issues = this.integrations.issues(row.provider);

      if (!issues) {
        throw new BadRequestException(
          buildApiError("INTEGRATION_ISSUES_UNSUPPORTED", `${row.provider} does not create issues`),
        );
      }

      const refreshed = await issues.refreshCredentials(row.credentials);

      if (refreshed) {
        await transaction
          .update(integration)
          .set({ credentials: refreshed })
          .where(eq(integration.id, row.id));
      }

      return { issues, credentials: refreshed ?? row.credentials };
    });
  }

  async listTeams(params: ActorTarget) {
    return runIntegrationCall({
      database: this.database,
      integrationId: params.id,
      run: async () => {
        const fresh = await this.openFreshCredentials(params);
        return fresh.issues.listTeams(fresh.credentials);
      },
    });
  }

  async updateSettings(params: UpdateSettingsParams) {
    const [existing] = await this.database
      .select({ settings: integration.settings })
      .from(integration)
      .where(
        and(eq(integration.id, params.id), eq(integration.organizationId, params.organizationId)),
      )
      .limit(1);

    const [updated] = await this.database
      .update(integration)
      .set({
        settings: params.defaultTeamId ? { defaultTeamId: params.defaultTeamId } : {},
      })
      .where(
        and(
          eq(integration.id, params.id),
          eq(integration.organizationId, params.organizationId),
          inArray(integration.provider, issueProviders),
        ),
      )
      .returning({ id: integration.id, name: integration.name, settings: integration.settings });

    const found = requireFound(
      updated,
      buildApiError("INTEGRATION_NOT_FOUND", "Integration not found"),
    );

    await this.auditLog.record({
      action: "integration.updated",
      target: { type: "integration", id: found.id, label: found.name },
      details: buildChanges(
        { defaultTeamId: existing?.settings.defaultTeamId ?? null },
        { defaultTeamId: found.settings.defaultTeamId ?? null },
      ),
    });

    return { defaultTeamId: found.settings.defaultTeamId ?? null };
  }

  async createIssue(params: CreateIssueParams) {
    return runIntegrationCall({
      database: this.database,
      integrationId: params.integrationId,
      recordSuccess: true,
      run: async () => {
        const fresh = await this.openFreshCredentials({
          id: params.integrationId,
          organizationId: params.organizationId,
        });

        return {
          ...(await fresh.issues.createIssue({
            credentials: fresh.credentials,
            teamId: params.teamId,
            title: params.title,
            description: params.description,
            url: params.url,
          })),
          provider: fresh.issues.provider,
        };
      },
    });
  }
}
