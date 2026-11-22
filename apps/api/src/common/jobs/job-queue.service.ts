import { Injectable, OnApplicationShutdown } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { alertQueueOptions } from "@openperf/server/alerting";
import { auditQueueOptions } from "@openperf/server/audit";
import { emailQueueOptions } from "@openperf/server/email";
import { ingestQueueOptions } from "@openperf/server/ingest";
import { integrationQueueOptions } from "@openperf/server/integrations";
import {
  createBoss,
  type Database,
  ensureQueues,
  sendJob,
  type SendJobParams,
} from "@openperf/server/postgres";
import { webhookQueueOptions } from "@openperf/server/webhooks";

@Injectable()
export class JobQueueService implements OnApplicationShutdown {
  private boss: Promise<ReturnType<typeof createBoss>> | undefined;

  constructor(@InjectDrizzle() private readonly database: Database) {}

  getStartedBoss() {
    this.boss ??= (async () => {
      const boss = createBoss({ client: this.database.$client });
      await boss.start();
      await ensureQueues({
        boss,
        queues: {
          ...alertQueueOptions,
          ...webhookQueueOptions,
          ...auditQueueOptions,
          ...integrationQueueOptions,
          ...ingestQueueOptions,
          ...emailQueueOptions,
        },
      });
      return boss;
    })().catch((error: unknown) => {
      this.boss = undefined;
      throw error;
    });

    return this.boss;
  }

  async send<Data extends object>(params: Omit<SendJobParams<Data>, "boss">) {
    return sendJob({ ...params, boss: await this.getStartedBoss() });
  }

  async onApplicationShutdown() {
    await (await this.boss)?.stop({ graceful: false });
  }
}
