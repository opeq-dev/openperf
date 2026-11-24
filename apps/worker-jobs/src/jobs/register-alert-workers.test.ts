import { beforeEach, describe, expect, it, mock } from "bun:test";

import * as alerting from "@openperf/server/alerting";
import { alertQueues, type DeliveryConfig } from "@openperf/server/alerting";
import { createIntegrations } from "@openperf/server/integrations";
import { createFakeBoss, createTestClickhouse } from "@openperf/server/testing";
import * as webhooks from "@openperf/server/webhooks";

const cleanAlertData = mock<typeof alerting.cleanAlertData>();
const deliverNotification = mock<typeof alerting.deliverNotification>();
const enqueueDueRules = mock<typeof alerting.enqueueDueRules>();
const evaluateAlertRule = mock<typeof alerting.evaluateAlertRule>();
const handleIssueSignals = mock<typeof alerting.handleIssueSignals>();
const sendRuleTest = mock<typeof alerting.sendRuleTest>();
const publishIssueSignalWebhooks = mock<typeof webhooks.publishIssueSignalWebhooks>();

await mock.module("@openperf/server/alerting", () => ({
  ...alerting,
  cleanAlertData,
  deliverNotification,
  enqueueDueRules,
  evaluateAlertRule,
  handleIssueSignals,
  sendRuleTest,
}));
await mock.module("@openperf/server/webhooks", () => ({ ...webhooks, publishIssueSignalWebhooks }));

const { registerAlertWorkers } = await import("./register-alert-workers");

const clickhouse = createTestClickhouse();
const config: DeliveryConfig = {
  appOrigin: "https://app.test",
  email: {},
  integrations: createIntegrations({ env: {} }),
};

const registerWithFakeBoss = async () => {
  const fake = createFakeBoss();
  await registerAlertWorkers({
    boss: fake.boss,
    clickhouse,
    config,
    database: fake.database,
    deliveryConcurrency: 1,
    evaluationConcurrency: 1,
    retentionDays: 30,
  });
  return fake;
};

describe("registerAlertWorkers", () => {
  beforeEach(() => {
    [
      cleanAlertData,
      deliverNotification,
      enqueueDueRules,
      evaluateAlertRule,
      handleIssueSignals,
      sendRuleTest,
      publishIssueSignalWebhooks,
    ].forEach((fn) => fn.mockReset());
  });

  it("should register a worker for every alert queue", async () => {
    const { getQueues } = await registerWithFakeBoss();

    expect(getQueues().toSorted()).toEqual(Object.values(alertQueues).toSorted());
  });

  it("should alert on and publish webhooks for issue signals when they arrive", async () => {
    const { boss, database, runJob } = await registerWithFakeBoss();
    const signals = [{ errorGroupId: "group-1", kind: "new" }];

    await runJob(alertQueues.issueSignals, { signals });

    expect(handleIssueSignals).toHaveBeenCalledWith({ boss, database, signals });
    expect(publishIssueSignalWebhooks).toHaveBeenCalledWith({ boss, database, signals });
  });

  it.each([
    {
      queue: alertQueues.evaluateTick,
      data: {},
      fn: enqueueDueRules,
      expected: {},
    },
    {
      queue: alertQueues.evaluateRule,
      data: { ruleId: "rule-1" },
      fn: evaluateAlertRule,
      expected: { clickhouse, ruleId: "rule-1" },
    },
    {
      queue: alertQueues.deliver,
      data: { deliveryId: "delivery-1" },
      fn: deliverNotification,
      expected: { config, deliveryId: "delivery-1" },
    },
    {
      queue: alertQueues.sendTest,
      data: { ruleId: "rule-1" },
      fn: sendRuleTest,
      expected: { ruleId: "rule-1" },
    },
  ])(
    "should pass the job data on when a $queue job runs",
    async ({ queue, data, fn, expected }) => {
      const { boss, database, runJob } = await registerWithFakeBoss();

      await runJob(queue, data);

      expect(fn).toHaveBeenCalledWith({ boss, database, ...expected });
    },
  );

  it("should clean alert data older than the retention when a cleanup job runs", async () => {
    const { database, runJob } = await registerWithFakeBoss();

    await runJob(alertQueues.cleanup);

    expect(cleanAlertData).toHaveBeenCalledWith({ database, retentionDays: 30 });
  });
});
