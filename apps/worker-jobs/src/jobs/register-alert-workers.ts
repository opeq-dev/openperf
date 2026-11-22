import {
  alertQueues,
  cleanAlertData,
  type DeliverJob,
  deliverNotification,
  type DeliveryConfig,
  enqueueDueRules,
  evaluateAlertRule,
  type EvaluateRuleJob,
  handleIssueSignals,
  type IssueSignalsJob,
  sendRuleTest,
  type SendRuleTestJob,
} from "@openperf/server/alerting";
import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { type createBoss, type Database, handleJobs } from "@openperf/server/postgres";
import { publishIssueSignalWebhooks } from "@openperf/server/webhooks";

interface RegisterAlertWorkersParams {
  boss: ReturnType<typeof createBoss>;
  clickhouse: ClickhouseConnection;
  config: DeliveryConfig;
  database: Database;
  deliveryConcurrency: number;
  evaluationConcurrency: number;
  retentionDays: number;
}

export const registerAlertWorkers = async (params: RegisterAlertWorkersParams) => {
  const shared = { database: params.database, boss: params.boss };

  await Promise.all([
    params.boss.work(
      alertQueues.issueSignals,
      handleJobs<IssueSignalsJob>(async (job) => {
        await handleIssueSignals({ ...shared, signals: job.data.signals });
        await publishIssueSignalWebhooks({ ...shared, signals: job.data.signals });
      }),
    ),
    params.boss.work(
      alertQueues.evaluateTick,
      handleJobs(() => enqueueDueRules({ database: params.database, boss: params.boss })),
    ),
    params.boss.work(
      alertQueues.evaluateRule,
      { localConcurrency: params.evaluationConcurrency },
      handleJobs<EvaluateRuleJob>((job) => {
        return evaluateAlertRule({
          ...shared,
          clickhouse: params.clickhouse,
          ruleId: job.data.ruleId,
        });
      }),
    ),
    params.boss.work(
      alertQueues.deliver,
      { localConcurrency: params.deliveryConcurrency },
      handleJobs<DeliverJob>((job) => {
        return deliverNotification({
          database: params.database,
          boss: params.boss,
          deliveryId: job.data.deliveryId,
          config: params.config,
        });
      }),
    ),
    params.boss.work(
      alertQueues.sendTest,
      handleJobs<SendRuleTestJob>((job) => sendRuleTest({ ...shared, ruleId: job.data.ruleId })),
    ),
    params.boss.work(
      alertQueues.cleanup,
      handleJobs(() => {
        return cleanAlertData({ database: params.database, retentionDays: params.retentionDays });
      }),
    ),
  ]);
};
