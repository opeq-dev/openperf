import { type createBoss, type Database, handleJobs } from "@openperf/server/postgres";
import {
  cleanWebhookDeliveries,
  deliverWebhook,
  type DeliverWebhookJob,
  webhookQueues,
} from "@openperf/server/webhooks";

interface RegisterWebhookWorkersParams {
  boss: ReturnType<typeof createBoss>;
  database: Database;
  deliveryConcurrency: number;
  encryptionKey: string | undefined;
}

export const registerWebhookWorkers = async (params: RegisterWebhookWorkersParams) => {
  const { encryptionKey } = params;

  await Promise.all([
    ...(encryptionKey
      ? [
          params.boss.work(
            webhookQueues.deliver,
            { localConcurrency: params.deliveryConcurrency },
            handleJobs<DeliverWebhookJob>((job) => {
              return deliverWebhook({
                database: params.database,
                deliveryId: job.data.deliveryId,
                encryptionKey,
              });
            }),
          ),
        ]
      : []),
    params.boss.work(
      webhookQueues.cleanup,
      handleJobs(() => cleanWebhookDeliveries({ database: params.database })),
    ),
  ]);
};
