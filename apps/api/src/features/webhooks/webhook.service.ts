import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Database, type Webhook, webhook, webhookDelivery } from "@openperf/server/postgres";
import {
  generateWebhookSecret,
  openWebhookSecret,
  sealWebhookSecret,
  sendWebhookTest,
} from "@openperf/server/webhooks";
import { and, desc, eq, getTableColumns, lt } from "drizzle-orm";
import { omit, unique } from "radashi";

import { AuditService, buildChanges } from "../../common/audit";
import type { ActorTarget, UserActor } from "../../common/auth";
import { buildApiError, requireCreated, requireFound } from "../../common/http";
import { JobQueueService } from "../../common/jobs";
import { ENVIRONMENT, type Environment } from "../../config";
import type { WebhookCreate, WebhookDeliveriesQuery, WebhookUpdate } from "./dto";

interface CreateParams extends UserActor {
  input: WebhookCreate;
}

interface ListDeliveriesParams extends ActorTarget {
  query: WebhookDeliveriesQuery;
}

interface UpdateParams extends ActorTarget {
  input: WebhookUpdate;
}

const webhookColumns = omit(getTableColumns(webhook), ["secret"]);

const pickAuditFields = (row: Pick<Webhook, "enabled" | "events" | "url">) => ({
  url: row.url,
  events: row.events,
  enabled: row.enabled,
});

@Injectable()
export class WebhookService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(ENVIRONMENT) private readonly environment: Environment,
    private readonly jobs: JobQueueService,
    private readonly auditLog: AuditService,
  ) {}

  private requireKey() {
    if (!this.environment.INTEGRATIONS_ENCRYPTION_KEY) {
      throw new BadRequestException(
        buildApiError(
          "WEBHOOKS_UNAVAILABLE",
          "Webhooks need INTEGRATIONS_ENCRYPTION_KEY on this server",
        ),
      );
    }

    return this.environment.INTEGRATIONS_ENCRYPTION_KEY;
  }

  private async requireWebhook(params: ActorTarget) {
    const [row] = await this.database
      .select()
      .from(webhook)
      .where(and(eq(webhook.id, params.id), eq(webhook.organizationId, params.organizationId)))
      .limit(1);

    return requireFound(row, buildApiError("WEBHOOK_NOT_FOUND", "Webhook not found"));
  }

  async findAll(params: UserActor) {
    return this.database
      .select(webhookColumns)
      .from(webhook)
      .where(eq(webhook.organizationId, params.organizationId))
      .orderBy(desc(webhook.createdAt), desc(webhook.id));
  }

  async findOne(params: ActorTarget) {
    const row = await this.requireWebhook(params);

    return { ...row, secret: openWebhookSecret({ key: this.requireKey(), sealed: row.secret }) };
  }

  async create(params: CreateParams) {
    const key = this.requireKey();

    const [created] = await this.database
      .insert(webhook)
      .values({
        organizationId: params.organizationId,
        url: params.input.url,
        secret: sealWebhookSecret({ key, secret: generateWebhookSecret() }),
        events: unique(params.input.events),
        createdBy: params.userId,
      })
      .returning(webhookColumns);

    const row = requireCreated(created, "Webhook");

    await this.auditLog.record({
      action: "webhook.created",
      target: { type: "webhook", id: row.id, label: row.url },
      details: pickAuditFields(row),
    });

    return row;
  }

  async update(params: UpdateParams) {
    const existing = await this.requireWebhook(params);

    const [updated] = await this.database
      .update(webhook)
      .set({
        url: params.input.url,
        events: params.input.events && unique(params.input.events),
        enabled: params.input.enabled,
        ...(params.input.enabled ? { consecutiveFailures: 0, lastError: null } : {}),
      })
      .where(eq(webhook.id, existing.id))
      .returning(webhookColumns);

    const row = requireCreated(updated, "Webhook");

    await this.auditLog.record({
      action: "webhook.updated",
      target: { type: "webhook", id: row.id, label: row.url },
      details: buildChanges(pickAuditFields(existing), pickAuditFields(row)),
    });

    return row;
  }

  async remove(params: ActorTarget) {
    const [removed] = await this.database
      .delete(webhook)
      .where(and(eq(webhook.id, params.id), eq(webhook.organizationId, params.organizationId)))
      .returning({ id: webhook.id, url: webhook.url });

    const found = requireFound(removed, buildApiError("WEBHOOK_NOT_FOUND", "Webhook not found"));

    await this.auditLog.record({
      action: "webhook.deleted",
      target: { type: "webhook", id: found.id, label: found.url },
    });

    return { id: found.id };
  }

  async sendTest(params: ActorTarget) {
    this.requireKey();
    const row = await this.requireWebhook(params);
    await sendWebhookTest({
      database: this.database,
      boss: await this.jobs.getStartedBoss(),
      webhookId: row.id,
    });
    return { queued: true };
  }

  async listDeliveries(params: ListDeliveriesParams) {
    const row = await this.requireWebhook(params);

    const deliveries = await this.database
      .select()
      .from(webhookDelivery)
      .where(
        and(
          eq(webhookDelivery.webhookId, row.id),
          params.query.cursor ? lt(webhookDelivery.id, params.query.cursor) : undefined,
        ),
      )
      .orderBy(desc(webhookDelivery.id))
      .limit(params.query.limit + 1);

    const page = deliveries.slice(0, params.query.limit);

    return {
      data: page,
      nextCursor: deliveries.length > params.query.limit ? (page.at(-1)?.id ?? null) : null,
    };
  }
}
