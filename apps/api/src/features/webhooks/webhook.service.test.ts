import { createDatabase } from "@openperf/server/postgres";
import { describe, expect, it } from "vite-plus/test";

import { AuditService } from "../../common/audit";
import { JobQueueService } from "../../common/jobs";
import { ClickhouseConnection } from "../../common/stores";
import { createTestEnvironment, readHttpError } from "../../testing";
import { WebhookService } from "./webhook.service";

const createService = () => {
  const environment = createTestEnvironment();
  const { database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });

  return new WebhookService(
    database,
    { ...environment, INTEGRATIONS_ENCRYPTION_KEY: undefined },
    new JobQueueService(database),
    new AuditService(new ClickhouseConnection(environment)),
  );
};

describe("WebhookService", () => {
  it.each([
    {
      name: "create a webhook",
      action: (service: WebhookService) =>
        service.create({
          organizationId: "org-1",
          userId: "u1",
          input: { url: "https://hooks.example.com", events: ["alert.firing"] },
        }),
    },
    {
      name: "send a test",
      action: (service: WebhookService) =>
        service.sendTest({ organizationId: "org-1", userId: "u1", id: "w1" }),
    },
  ])("should refuse to $name without an encryption key", async ({ action }) => {
    const service = createService();
    expect(await readHttpError(() => action(service))).toMatchObject({
      status: 400,
      response: { code: "WEBHOOKS_UNAVAILABLE" },
    });
  });
});
