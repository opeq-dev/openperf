import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { alertQueues, type SendRuleTestJob } from "@openperf/server/alerting";
import {
  alertEvent,
  alertProviders,
  alertRule,
  alertRuleIntegration,
  alertRuleSubscriber,
  alertState,
  type Database,
  type DatabaseTransaction,
  integration,
  member,
  notificationDelivery,
  project,
  user,
} from "@openperf/server/postgres";
import { and, desc, eq, getTableColumns, inArray, max, type SQL, sql } from "drizzle-orm";
import { isArrayEqual, mapify, omit, unique } from "radashi";

import { AuditService, buildChanges } from "../../common/audit";
import type { ActorTarget, UserActor } from "../../common/auth";
import { buildApiError, requireCreated, requireFound } from "../../common/http";
import { JobQueueService } from "../../common/jobs";
import type { AlertRuleCreate, AlertRuleUpdate } from "./dto";
import { normalizeAlertCondition } from "./libs";
import type { AlertEvent, AlertRule, AlertRuleDetail } from "./response";

interface CreateParams extends UserActor {
  input: AlertRuleCreate;
}

interface FindAllParams extends UserActor {
  projectId?: string | undefined;
}

interface InsertLinksParams {
  integrationIds: string[] | undefined;
  ruleId: string;
  subscriberIds: string[] | undefined;
  transaction: DatabaseTransaction;
}

interface RequireRuleIdParams {
  id: string;
  organizationId: string;
}

interface SetSubscriptionParams extends ActorTarget {
  subscribed: boolean;
}

interface UpdateParams extends ActorTarget {
  input: AlertRuleUpdate;
}

interface ValidateLinksParams {
  integrationIds: string[];
  organizationId: string;
  subscriberIds: string[];
}

const alertRuleColumns = omit(getTableColumns(alertRule), ["createdBy"]);

const pickAuditFields = (rule: AlertRule) => ({
  name: rule.name,
  kind: rule.kind,
  environments: rule.environments,
  comparison: rule.comparison,
  threshold: rule.threshold,
  windowMinutes: rule.windowMinutes,
  cooldownMinutes: rule.cooldownMinutes,
  notifyRecovery: rule.notifyRecovery,
  enabled: rule.enabled,
  mutedUntil: rule.mutedUntil,
  integrationIds: rule.integrationIds,
});

@Injectable()
export class AlertRuleService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly jobs: JobQueueService,
    private readonly auditLog: AuditService,
  ) {}

  private async readRules(where: SQL | undefined, userId: string): Promise<AlertRule[]> {
    const rows = await this.database
      .select({
        ...alertRuleColumns,
        projectName: project.name,
        createdBy: { id: user.id, name: user.name },
      })
      .from(alertRule)
      .innerJoin(project, eq(project.id, alertRule.projectId))
      .leftJoin(user, eq(user.id, alertRule.createdBy))
      .where(where)
      .orderBy(desc(alertRule.createdAt), desc(alertRule.id));

    if (rows.length === 0) {
      return [];
    }

    const ids = rows.map((row) => row.id);

    const [integrations, subscribers, firing, triggered] = await Promise.all([
      this.database
        .select({ ruleId: alertRuleIntegration.ruleId, id: alertRuleIntegration.integrationId })
        .from(alertRuleIntegration)
        .where(inArray(alertRuleIntegration.ruleId, ids)),
      this.database
        .select({ ruleId: alertRuleSubscriber.ruleId, id: alertRuleSubscriber.userId })
        .from(alertRuleSubscriber)
        .where(inArray(alertRuleSubscriber.ruleId, ids)),
      this.database
        .selectDistinct({ ruleId: alertState.ruleId })
        .from(alertState)
        .where(and(inArray(alertState.ruleId, ids), eq(alertState.phase, "firing"))),
      this.database
        .select({ ruleId: alertEvent.ruleId, last: max(alertEvent.createdAt) })
        .from(alertEvent)
        .where(
          and(
            inArray(alertEvent.ruleId, ids),
            inArray(alertEvent.type, ["new", "regressed", "spike", "firing"]),
          ),
        )
        .groupBy(alertEvent.ruleId),
    ]);

    const firingIds = new Set(firing.map((row) => row.ruleId));

    const lastTriggered = mapify(
      triggered,
      (row) => row.ruleId,
      (row) => row.last,
    );

    return rows.map((row) => {
      const subscriberIds = subscribers
        .filter((link) => link.ruleId === row.id)
        .map((link) => link.id);

      return Object.assign(row, {
        phase: firingIds.has(row.id) ? ("firing" as const) : ("ok" as const),
        lastTriggeredAt: lastTriggered.get(row.id) ?? null,
        subscribed: subscriberIds.includes(userId),
        subscriberCount: subscriberIds.length,
        integrationIds: integrations
          .filter((link) => link.ruleId === row.id)
          .map((link) => link.id),
      });
    });
  }

  private async requireRule(params: ActorTarget) {
    const [rule] = await this.readRules(
      and(eq(alertRule.id, params.id), eq(alertRule.organizationId, params.organizationId)),
      params.userId,
    );

    return requireFound(rule, buildApiError("ALERT_RULE_NOT_FOUND", "Alert rule not found"));
  }

  private async requireRuleId(params: RequireRuleIdParams) {
    const [rule] = await this.database
      .select({ id: alertRule.id })
      .from(alertRule)
      .where(and(eq(alertRule.id, params.id), eq(alertRule.organizationId, params.organizationId)))
      .limit(1);

    return requireFound(rule, buildApiError("ALERT_RULE_NOT_FOUND", "Alert rule not found")).id;
  }

  private async readEvents(ruleId: string): Promise<AlertEvent[]> {
    const events = await this.database
      .select()
      .from(alertEvent)
      .where(eq(alertEvent.ruleId, ruleId))
      .orderBy(desc(alertEvent.createdAt), desc(alertEvent.id))
      .limit(20);

    const deliveries =
      events.length === 0
        ? []
        : await this.database
            .select({
              ...getTableColumns(notificationDelivery),
              recipient: sql<string>`coalesce(${integration.name}, ${user.name}, 'Removed')`,
            })
            .from(notificationDelivery)
            .leftJoin(integration, eq(integration.id, notificationDelivery.integrationId))
            .leftJoin(user, eq(user.id, notificationDelivery.userId))
            .where(
              inArray(
                notificationDelivery.eventId,
                events.map((event) => event.id),
              ),
            )
            .orderBy(notificationDelivery.createdAt, notificationDelivery.id);

    return events.map((event) => ({
      id: event.id,
      type: event.type,
      value: event.snapshot.value,
      environments: event.snapshot.environments,
      group: event.snapshot.group,
      deliveries: deliveries.filter((delivery) => delivery.eventId === event.id),
      createdAt: event.createdAt,
    }));
  }

  private async validateLinks(params: ValidateLinksParams) {
    const [knownIntegrations, knownMembers] = await Promise.all([
      params.integrationIds.length === 0
        ? []
        : this.database
            .select({ id: integration.id })
            .from(integration)
            .where(
              and(
                eq(integration.organizationId, params.organizationId),
                inArray(integration.id, params.integrationIds),
                inArray(integration.provider, alertProviders),
              ),
            ),
      params.subscriberIds.length === 0
        ? []
        : this.database
            .select({ id: member.userId })
            .from(member)
            .where(
              and(
                eq(member.organizationId, params.organizationId),
                inArray(member.userId, params.subscriberIds),
              ),
            ),
    ]);

    if (knownIntegrations.length !== params.integrationIds.length) {
      throw new BadRequestException(
        buildApiError(
          "ALERT_RULE_INTEGRATION_INVALID",
          "One of the integrations does not belong to this organization or does not receive alerts",
        ),
      );
    }

    if (knownMembers.length !== params.subscriberIds.length) {
      throw new BadRequestException(
        buildApiError(
          "ALERT_RULE_SUBSCRIBER_INVALID",
          "One of the subscribers is not a member of this organization",
        ),
      );
    }
  }

  private async insertLinks(params: InsertLinksParams) {
    if (params.integrationIds?.length) {
      await params.transaction
        .insert(alertRuleIntegration)
        .values(
          params.integrationIds.map((integrationId) => ({ ruleId: params.ruleId, integrationId })),
        );
    }

    if (params.subscriberIds?.length) {
      await params.transaction
        .insert(alertRuleSubscriber)
        .values(params.subscriberIds.map((userId) => ({ ruleId: params.ruleId, userId })));
    }
  }

  async findAll(params: FindAllParams) {
    return this.readRules(
      and(
        eq(alertRule.organizationId, params.organizationId),
        params.projectId ? eq(alertRule.projectId, params.projectId) : undefined,
      ),
      params.userId,
    );
  }

  async findOne(params: ActorTarget): Promise<AlertRuleDetail> {
    const rule = await this.requireRule(params);

    const [subscribers, events] = await Promise.all([
      this.database
        .select({ id: user.id, name: user.name, email: user.email })
        .from(alertRuleSubscriber)
        .innerJoin(user, eq(user.id, alertRuleSubscriber.userId))
        .where(eq(alertRuleSubscriber.ruleId, rule.id))
        .orderBy(user.name),
      this.readEvents(rule.id),
    ]);

    return { ...rule, subscribers, events };
  }

  async create(params: CreateParams) {
    const [owner] = await this.database
      .select({ id: project.id })
      .from(project)
      .where(
        and(
          eq(project.id, params.input.projectId),
          eq(project.organizationId, params.organizationId),
        ),
      )
      .limit(1);

    if (!owner) {
      throw new BadRequestException(buildApiError("PROJECT_NOT_FOUND", "Project not found"));
    }

    const condition = normalizeAlertCondition({
      kind: params.input.kind,
      comparison: params.input.comparison ?? null,
      threshold: params.input.threshold ?? null,
      windowMinutes: params.input.windowMinutes ?? null,
    });

    const integrationIds = unique(params.input.integrationIds ?? []);
    const subscriberIds = unique(params.input.subscriberIds ?? []);

    await this.validateLinks({
      organizationId: params.organizationId,
      integrationIds,
      subscriberIds,
    });

    const id = await this.database.transaction(async (transaction) => {
      const [created] = await transaction
        .insert(alertRule)
        .values({
          organizationId: params.organizationId,
          projectId: params.input.projectId,
          name: params.input.name,
          ...condition,
          environments: unique(params.input.environments ?? []),
          cooldownMinutes: params.input.cooldownMinutes ?? 30,
          notifyRecovery: params.input.notifyRecovery ?? true,
          enabled: params.input.enabled ?? true,
          createdBy: params.userId,
        })
        .returning({ id: alertRule.id });

      const ruleId = requireCreated(created, "Alert rule").id;
      await this.insertLinks({ transaction, ruleId, integrationIds, subscriberIds });
      return ruleId;
    });

    const rule = await this.requireRule({ ...params, id });

    await this.auditLog.record({
      action: "alert_rule.created",
      projectId: rule.projectId,
      target: { type: "alert_rule", id: rule.id, label: rule.name },
      details: pickAuditFields(rule),
    });

    return rule;
  }

  async update(params: UpdateParams) {
    const existing = await this.requireRule(params);

    const condition = normalizeAlertCondition({
      kind: params.input.kind ?? existing.kind,
      comparison:
        params.input.comparison === undefined ? existing.comparison : params.input.comparison,
      threshold: params.input.threshold === undefined ? existing.threshold : params.input.threshold,
      windowMinutes:
        params.input.windowMinutes === undefined
          ? existing.windowMinutes
          : params.input.windowMinutes,
    });

    const environments = params.input.environments
      ? unique(params.input.environments)
      : existing.environments;

    const reset =
      params.input.enabled === false ||
      condition.kind !== existing.kind ||
      condition.comparison !== existing.comparison ||
      condition.threshold !== existing.threshold ||
      condition.windowMinutes !== existing.windowMinutes ||
      !isArrayEqual(environments.toSorted(), existing.environments.toSorted());

    const integrationIds = params.input.integrationIds && unique(params.input.integrationIds);
    const subscriberIds = params.input.subscriberIds && unique(params.input.subscriberIds);

    await this.validateLinks({
      organizationId: params.organizationId,
      integrationIds: integrationIds ?? [],
      subscriberIds: subscriberIds ?? [],
    });

    await this.database.transaction(async (transaction) => {
      await transaction
        .update(alertRule)
        .set({
          ...condition,
          environments,
          name: params.input.name,
          cooldownMinutes: params.input.cooldownMinutes,
          notifyRecovery: params.input.notifyRecovery,
          enabled: params.input.enabled,
          mutedUntil:
            typeof params.input.mutedUntil === "string"
              ? new Date(params.input.mutedUntil)
              : params.input.mutedUntil,
        })
        .where(eq(alertRule.id, params.id));

      if (integrationIds) {
        await transaction
          .delete(alertRuleIntegration)
          .where(eq(alertRuleIntegration.ruleId, params.id));
      }

      if (subscriberIds) {
        await transaction
          .delete(alertRuleSubscriber)
          .where(eq(alertRuleSubscriber.ruleId, params.id));
      }

      await this.insertLinks({ transaction, ruleId: params.id, integrationIds, subscriberIds });

      if (reset) {
        await transaction.delete(alertState).where(eq(alertState.ruleId, params.id));
      }
    });

    const rule = await this.requireRule(params);

    await this.auditLog.record({
      action: "alert_rule.updated",
      projectId: rule.projectId,
      target: { type: "alert_rule", id: rule.id, label: rule.name },
      details: buildChanges(pickAuditFields(existing), pickAuditFields(rule)),
    });

    return rule;
  }

  async remove(params: ActorTarget) {
    const [removed] = await this.database
      .delete(alertRule)
      .where(and(eq(alertRule.id, params.id), eq(alertRule.organizationId, params.organizationId)))
      .returning({ id: alertRule.id, name: alertRule.name, projectId: alertRule.projectId });

    const found = requireFound(
      removed,
      buildApiError("ALERT_RULE_NOT_FOUND", "Alert rule not found"),
    );

    await this.auditLog.record({
      action: "alert_rule.deleted",
      projectId: found.projectId,
      target: { type: "alert_rule", id: found.id, label: found.name },
    });

    return { id: found.id };
  }

  async setSubscription(params: SetSubscriptionParams) {
    const ruleId = await this.requireRuleId(params);

    await (params.subscribed
      ? this.database
          .insert(alertRuleSubscriber)
          .values({ ruleId, userId: params.userId })
          .onConflictDoNothing()
      : this.database
          .delete(alertRuleSubscriber)
          .where(
            and(
              eq(alertRuleSubscriber.ruleId, ruleId),
              eq(alertRuleSubscriber.userId, params.userId),
            ),
          ));

    return { subscribed: params.subscribed };
  }

  async sendTest(params: ActorTarget) {
    const ruleId = await this.requireRuleId(params);
    const boss = await this.jobs.getStartedBoss();
    await boss.send(alertQueues.sendTest, { ruleId } satisfies SendRuleTestJob);
    return { queued: true };
  }
}
