import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { hashApiToken } from "@openperf/server/access";
import type { InboundHeaders, Integrations, SealedChannel } from "@openperf/server/integrations";
import {
  authSchema,
  type Database,
  integration,
  integrationConnection,
  type IntegrationProvider,
} from "@openperf/server/postgres";
import { and, eq, gt, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { buildApiError, requireFound } from "../../common/http";
import { IntegrationService } from "./integration.service";
import { hasWriteAccess, INTEGRATIONS } from "./libs";

interface ConnectParams {
  channel: SealedChannel;
  provider: IntegrationProvider;
  requestId: string;
  token: string;
}

interface MigrateParams {
  credentials: string;
  fromExternalId: string;
  provider: IntegrationProvider;
  toExternalId: string;
}

interface ReceiveParams {
  body: unknown;
  headers: InboundHeaders;
  provider: IntegrationProvider;
  requestId: string;
}

interface SetStatusParams {
  error: null | string;
  externalId: string;
  provider: IntegrationProvider;
}

@Injectable()
export class IntegrationInboundService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(INTEGRATIONS) private readonly integrations: Integrations,
    private readonly integrationService: IntegrationService,
  ) {}

  private async connect(params: ConnectParams) {
    const [connection] = await this.database
      .delete(integrationConnection)
      .where(
        and(
          eq(integrationConnection.tokenHash, hashApiToken(params.token)),
          eq(integrationConnection.provider, params.provider),
          gt(integrationConnection.expiresAt, new Date()),
        ),
      )
      .returning();

    if (
      !connection ||
      !(await hasWriteAccess({
        database: this.database,
        organizationId: connection.organizationId,
        userId: connection.userId,
      }))
    ) {
      return null;
    }

    const [actor] = await this.database
      .select({ name: authSchema.user.name })
      .from(authSchema.user)
      .where(eq(authSchema.user.id, connection.userId))
      .limit(1);

    await this.integrationService.upsertIntegration({
      audit: {
        organizationId: connection.organizationId,
        actor: { type: "user", id: connection.userId, label: actor?.name ?? "" },
        oauthClient: null,
        source: "integration",
        ip: null,
        userAgent: null,
        requestId: params.requestId,
      },
      organizationId: connection.organizationId,
      provider: params.provider,
      channel: params.channel,
      connectedBy: connection.userId,
    });

    const [organization] = await this.database
      .select({ name: authSchema.organization.name })
      .from(authSchema.organization)
      .where(eq(authSchema.organization.id, connection.organizationId))
      .limit(1);

    return organization?.name ?? "OpenPerf";
  }

  private async migrate(params: MigrateParams) {
    const migrated = alias(integration, "migrated");

    await this.database.transaction(async (transaction) => {
      await transaction.delete(integration).where(
        and(
          eq(integration.provider, params.provider),
          eq(integration.externalId, params.fromExternalId),
          inArray(
            integration.organizationId,
            transaction
              .select({ organizationId: migrated.organizationId })
              .from(migrated)
              .where(
                and(
                  eq(migrated.provider, params.provider),
                  eq(migrated.externalId, params.toExternalId),
                ),
              ),
          ),
        ),
      );

      await transaction
        .update(integration)
        .set({
          externalId: params.toExternalId,
          credentials: params.credentials,
        })
        .where(
          and(
            eq(integration.provider, params.provider),
            eq(integration.externalId, params.fromExternalId),
          ),
        );
    });
  }

  private async setStatus(params: SetStatusParams) {
    await this.database
      .update(integration)
      .set({
        status: params.error ? "error" : "active",
        lastError: params.error,
        lastErrorAt: params.error ? new Date() : null,
      })
      .where(
        and(
          eq(integration.provider, params.provider),
          eq(integration.externalId, params.externalId),
        ),
      );
  }

  async receive(params: ReceiveParams) {
    const inbound = requireFound(
      this.integrations.inbound(params.provider),
      buildApiError(
        "INTEGRATION_WEBHOOK_UNSUPPORTED",
        `${params.provider} does not accept webhooks`,
      ),
    );

    if (!inbound.verify(params.headers)) {
      throw new UnauthorizedException(
        buildApiError(
          "INTEGRATION_WEBHOOK_SECRET_INVALID",
          `Invalid ${params.provider} webhook secret`,
        ),
      );
    }

    const event = inbound.receive(params.body);

    if (event?.type === "connect") {
      return event.reply(
        await this.connect({ ...event, provider: params.provider, requestId: params.requestId }),
      );
    }

    if (event?.type === "migrate") {
      await this.migrate({ ...event, provider: params.provider });
    }

    if (event?.type === "status") {
      await this.setStatus({ ...event, provider: params.provider });
    }

    return {};
  }
}
