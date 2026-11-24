import { randomBytes } from "node:crypto";

import { BadRequestException, Inject, Injectable, Logger } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { hashApiToken } from "@openperf/server/access";
import { buildAlertMessage, toDeliveryError } from "@openperf/server/alerting";
import type { AuditContext } from "@openperf/server/audit";
import {
  getIntegrationUrl,
  integrationQueues,
  type Integrations,
  recordIntegrationResult,
  type RepositorySyncJob,
  type SealedChannel,
  sendIntegrationAlert,
} from "@openperf/server/integrations";
import {
  alertRuleIntegration,
  type Database,
  integration,
  integrationConnection,
  type IntegrationProvider,
  user,
} from "@openperf/server/postgres";
import { and, count, desc, eq, getTableColumns, gt, inArray, type SQL, sql } from "drizzle-orm";
import { mapify, omit } from "radashi";

import { AuditService, readAuditContext } from "../../common/audit";
import type { ActorTarget, UserActor } from "../../common/auth";
import { buildApiError, requireCreated, requireFound } from "../../common/http";
import { JobQueueService } from "../../common/jobs";
import { ENVIRONMENT, type Environment } from "../../config";
import { findOrganizationSlug } from "../organizations/libs";
import type { ConnectCallbackQuery } from "./dto";
import { CONNECTION_TTL_MS, hasWriteAccess, INTEGRATIONS } from "./libs";
import type { IntegrationTestResult } from "./response";

interface CompleteConnectParams {
  activeOrganizationId: string;
  provider: IntegrationProvider;
  query: ConnectCallbackQuery;
  userId: string;
}

interface ConnectParams extends UserActor {
  provider: IntegrationProvider;
}

interface FindOneParams {
  id: string;
  organizationId: string;
}

interface UpsertIntegrationParams {
  audit: AuditContext;
  channel: SealedChannel;
  connectedBy: string;
  organizationId: string;
  provider: IntegrationProvider;
}

const integrationColumns = omit(getTableColumns(integration), [
  "connectedBy",
  "credentials",
  "settings",
]);

@Injectable()
export class IntegrationService {
  private readonly logger = new Logger(IntegrationService.name);

  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(INTEGRATIONS) private readonly integrations: Integrations,
    private readonly jobs: JobQueueService,
    @Inject(ENVIRONMENT) private readonly environment: Environment,
    private readonly auditLog: AuditService,
  ) {}

  private async findOne(params: FindOneParams) {
    const [found] = await this.database
      .select()
      .from(integration)
      .where(
        and(eq(integration.id, params.id), eq(integration.organizationId, params.organizationId)),
      )
      .limit(1);

    return requireFound(found, buildApiError("INTEGRATION_NOT_FOUND", "Integration not found"));
  }

  private async readIntegrations(where: SQL | undefined) {
    const rows = await this.database
      .select({
        ...integrationColumns,
        connectedBy: { id: user.id, name: user.name },
        settings: {
          defaultTeamId: sql<null | string>`${integration.settings}->>'defaultTeamId'`,
        },
      })
      .from(integration)
      .leftJoin(user, eq(user.id, integration.connectedBy))
      .where(where)
      .orderBy(desc(integration.createdAt), desc(integration.id));

    const counts =
      rows.length === 0
        ? []
        : await this.database
            .select({ integrationId: alertRuleIntegration.integrationId, rules: count() })
            .from(alertRuleIntegration)
            .where(
              inArray(
                alertRuleIntegration.integrationId,
                rows.map((row) => row.id),
              ),
            )
            .groupBy(alertRuleIntegration.integrationId);

    const ruleCounts = mapify(
      counts,
      (row) => row.integrationId,
      (row) => row.rules,
    );

    return rows.map((row) => Object.assign(row, { ruleCount: ruleCounts.get(row.id) ?? 0 }));
  }

  async findAll(params: UserActor) {
    return this.readIntegrations(eq(integration.organizationId, params.organizationId));
  }

  getProviders() {
    return this.integrations.providers;
  }

  async connect(params: ConnectParams) {
    const connect = this.integrations.connect(params.provider);

    if (!connect) {
      throw new BadRequestException(
        buildApiError(
          "INTEGRATION_NOT_CONFIGURED",
          `${params.provider} is not configured on this server`,
        ),
      );
    }

    const token = randomBytes(24).toString("base64url");
    const expiresAt = new Date(Date.now() + CONNECTION_TTL_MS);

    await this.database.insert(integrationConnection).values({
      tokenHash: hashApiToken(token),
      organizationId: params.organizationId,
      userId: params.userId,
      provider: params.provider,
      expiresAt,
    });

    return {
      url: connect.start({
        state: token,
        callbackUrl: getIntegrationUrl({
          apiOrigin: this.environment.API_ORIGIN,
          path: `${params.provider}/callback`,
        }),
      }),
      expiresAt,
    };
  }

  async upsertIntegration(params: UpsertIntegrationParams) {
    const [saved] = await this.database
      .insert(integration)
      .values({
        organizationId: params.organizationId,
        provider: params.provider,
        externalId: params.channel.externalId,
        name: params.channel.name,
        workspace: params.channel.workspace,
        credentials: params.channel.credentials,
        connectedBy: params.connectedBy,
      })
      .onConflictDoUpdate({
        target: [integration.organizationId, integration.provider, integration.externalId],
        set: {
          credentials: params.channel.credentials,
          workspace: params.channel.workspace,
          status: "active",
          lastError: null,
          lastErrorAt: null,
          connectedAt: new Date(),
        },
      })
      .returning();

    const created = requireCreated(saved, "Integration");

    await this.auditLog.record(
      {
        action: "integration.connected",
        target: { type: "integration", id: created.id, label: created.name },
        details: { provider: created.provider, workspace: created.workspace },
      },
      params.audit,
    );

    return created;
  }

  async completeConnect(params: CompleteConnectParams) {
    const readCallback = requireFound(
      this.integrations.connect(params.provider)?.callback,
      buildApiError(
        "INTEGRATION_CALLBACK_UNSUPPORTED",
        `${params.provider} does not connect through a callback`,
      ),
    );

    const buildRedirectUrl = async (organizationId: string, search: Record<string, string>) => {
      const slug = organizationId
        ? await findOrganizationSlug({ database: this.database, organizationId })
        : null;

      if (!slug) {
        return new URL("/", this.environment.APP_DASHBOARD_ORIGIN).href;
      }

      const url = new URL(
        `/${encodeURIComponent(slug)}/settings/organization/integrations/${params.provider}`,
        this.environment.APP_DASHBOARD_ORIGIN,
      );

      url.search = new URLSearchParams(search).toString();
      return url.href;
    };

    const callback = readCallback({
      query: params.query,
      callbackUrl: getIntegrationUrl({
        apiOrigin: this.environment.API_ORIGIN,
        path: `${params.provider}/callback`,
      }),
    });

    if ("error" in callback) {
      return buildRedirectUrl(params.activeOrganizationId, { error: callback.error });
    }

    const [connection] = await this.database
      .delete(integrationConnection)
      .where(
        and(
          eq(integrationConnection.tokenHash, hashApiToken(callback.state)),
          eq(integrationConnection.provider, params.provider),
          eq(integrationConnection.userId, params.userId),
          gt(integrationConnection.expiresAt, new Date()),
        ),
      )
      .returning();

    if (!connection) {
      return buildRedirectUrl(params.activeOrganizationId, { error: "expired" });
    }

    if (
      !(await hasWriteAccess({
        database: this.database,
        organizationId: connection.organizationId,
        userId: params.userId,
      }))
    ) {
      return buildRedirectUrl(connection.organizationId, { error: "forbidden" });
    }

    let channel: Awaited<ReturnType<typeof callback.complete>>;
    try {
      channel = await callback.complete();
    } catch (error) {
      this.logger.warn(
        { provider: params.provider, err: error },
        "Could not finish the integration connection",
      );
      return buildRedirectUrl(connection.organizationId, { error: "exchange_failed" });
    }

    if ("error" in channel) {
      return buildRedirectUrl(connection.organizationId, { error: channel.error });
    }

    const saved = await this.upsertIntegration({
      audit: { ...readAuditContext(), organizationId: connection.organizationId },
      organizationId: connection.organizationId,
      provider: params.provider,
      channel,
      connectedBy: params.userId,
    });

    if (this.integrations.code(params.provider)) {
      await this.jobs.send({
        name: integrationQueues.repositorySync,
        data: {
          integrationId: saved.id,
          organizationId: saved.organizationId,
        } satisfies RepositorySyncJob,
        options: { singletonKey: saved.id },
      });
    }

    return buildRedirectUrl(connection.organizationId, { connected: saved.id });
  }

  async remove(params: ActorTarget) {
    const [removed] = await this.database
      .delete(integration)
      .where(
        and(eq(integration.id, params.id), eq(integration.organizationId, params.organizationId)),
      )
      .returning({
        id: integration.id,
        name: integration.name,
        provider: integration.provider,
        credentials: integration.credentials,
      });

    const found = requireFound(
      removed,
      buildApiError("INTEGRATION_NOT_FOUND", "Integration not found"),
    );

    try {
      await this.integrations.connect(found.provider)?.revoke?.(found.credentials);
    } catch (error) {
      this.logger.warn(
        { provider: found.provider, err: error },
        "Could not revoke the integration token",
      );
    }

    await this.auditLog.record({
      action: "integration.disconnected",
      target: { type: "integration", id: found.id, label: found.name },
      details: { provider: found.provider },
    });

    return { id: found.id };
  }

  async sendTest(params: ActorTarget): Promise<IntegrationTestResult> {
    const found = await this.findOne(params);

    const organizationSlug = await findOrganizationSlug({
      database: this.database,
      organizationId: found.organizationId,
    });

    if (!organizationSlug) {
      throw new BadRequestException(
        buildApiError("ORGANIZATION_REQUIRED", "Select an organization"),
      );
    }

    if (!this.integrations.alerts(found.provider)) {
      throw new BadRequestException(
        buildApiError(
          "INTEGRATION_ALERTS_UNSUPPORTED",
          `${found.provider} does not receive alerts`,
        ),
      );
    }

    try {
      await sendIntegrationAlert({
        integrations: this.integrations,
        integration: found,
        message: buildAlertMessage({
          type: "test",
          snapshot: {
            ruleName: "OpenPerf is connected",
            kind: null,
            projectId: null,
            projectName: null,
            environments: [],
            value: null,
            threshold: null,
            comparison: null,
            windowMinutes: null,
            group: null,
          },
          ruleId: null,
          appOrigin: this.environment.APP_DASHBOARD_ORIGIN,
          organizationSlug,
        }),
      });

      await recordIntegrationResult({
        database: this.database,
        integrationId: found.id,
        error: null,
      });

      return { delivered: true, error: null };
    } catch (error) {
      const failure = toDeliveryError(error);

      await recordIntegrationResult({
        database: this.database,
        integrationId: found.id,
        error: failure,
      });

      return { delivered: false, error: failure.message };
    }
  }
}
